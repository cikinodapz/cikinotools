use image::{imageops::FilterType, ImageBuffer, Rgba, RgbaImage};
use qrcode::{render::svg, EcLevel, QrCode};
use std::io::Cursor;

pub fn parse_ec_level(level: &str) -> Result<EcLevel, String> {
    match level.to_uppercase().as_str() {
        "L" => Ok(EcLevel::L),
        "M" => Ok(EcLevel::M),
        "Q" => Ok(EcLevel::Q),
        "H" => Ok(EcLevel::H),
        other => Err(format!("Unsupported error correction level: {other}")),
    }
}

pub fn parse_hex_color(hex: &str) -> Result<Rgba<u8>, String> {
    let cleaned = hex.trim().trim_start_matches('#');
    if cleaned.len() != 6 {
        return Err(format!("Expected 6-digit hex color, got '{hex}'"));
    }
    let r = u8::from_str_radix(&cleaned[0..2], 16).map_err(|_| format!("Invalid hex color: {hex}"))?;
    let g = u8::from_str_radix(&cleaned[2..4], 16).map_err(|_| format!("Invalid hex color: {hex}"))?;
    let b = u8::from_str_radix(&cleaned[4..6], 16).map_err(|_| format!("Invalid hex color: {hex}"))?;
    Ok(Rgba([r, g, b, 255]))
}

pub fn generate_qr_svg(
    content: &str,
    ec_level: &str,
    fg_hex: &str,
    bg_hex: &str,
    quiet_zone: bool,
    min_dim: u32,
) -> Result<String, String> {
    if content.trim().is_empty() {
        return Err("QR content cannot be empty".to_string());
    }
    let _ = parse_hex_color(fg_hex)?;
    let _ = parse_hex_color(bg_hex)?;
    let ec = parse_ec_level(ec_level)?;
    let code = QrCode::with_error_correction_level(content.as_bytes(), ec)
        .map_err(|e| format!("Failed to encode QR code: {e}"))?;

    let dim = min_dim.clamp(128, 2048);
    let svg_markup = code
        .render::<svg::Color>()
        .min_dimensions(dim, dim)
        .quiet_zone(quiet_zone)
        .dark_color(svg::Color(fg_hex))
        .light_color(svg::Color(bg_hex))
        .build();

    Ok(svg_markup)
}

pub fn generate_qr_png(
    content: &str,
    ec_level: &str,
    fg_hex: &str,
    bg_hex: &str,
    quiet_zone: bool,
    scale: u32,
    logo_bytes: Option<&[u8]>,
) -> Result<Vec<u8>, String> {
    if content.trim().is_empty() {
        return Err("QR content cannot be empty".to_string());
    }
    let fg = parse_hex_color(fg_hex)?;
    let bg = parse_hex_color(bg_hex)?;
    let ec = parse_ec_level(ec_level)?;
    let code = QrCode::with_error_correction_level(content.as_bytes(), ec)
        .map_err(|e| format!("Failed to encode QR code: {e}"))?;

    let module_count = code.width() as u32;
    let margin_modules: u32 = if quiet_zone { 4 } else { 0 };
    let total_modules = module_count + margin_modules * 2;
    let px_per_module = scale.clamp(2, 32);
    let img_size = total_modules * px_per_module;

    let mut img: RgbaImage = ImageBuffer::from_pixel(img_size, img_size, bg);

    for y in 0..module_count {
        for x in 0..module_count {
            if code[(x as usize, y as usize)] == qrcode::Color::Dark {
                let start_x = (x + margin_modules) * px_per_module;
                let start_y = (y + margin_modules) * px_per_module;
                for dy in 0..px_per_module {
                    for dx in 0..px_per_module {
                        img.put_pixel(start_x + dx, start_y + dy, fg);
                    }
                }
            }
        }
    }

    if let Some(bytes) = logo_bytes {
        if !bytes.is_empty() {
            overlay_center_logo(&mut img, bytes, bg)?;
        }
    }

    let mut out = Cursor::new(Vec::new());
    image::DynamicImage::ImageRgba8(img)
        .write_to(&mut out, image::ImageFormat::Png)
        .map_err(|e| format!("Failed to encode QR PNG: {e}"))?;

    Ok(out.into_inner())
}

fn overlay_center_logo(qr_img: &mut RgbaImage, logo_bytes: &[u8], bg: Rgba<u8>) -> Result<(), String> {
    let logo = image::load_from_memory(logo_bytes)
        .map_err(|e| format!("Failed to decode center logo image: {e}"))?;

    // Cap logo footprint at 20% of QR width so error correction can recover covered modules.
    let qr_size = qr_img.width();
    let max_logo_dim = ((qr_size as f32) * 0.20).round().max(16.0) as u32;
    let pad = ((max_logo_dim as f32) * 0.14).round().max(4.0) as u32;

    let resized = logo.resize(max_logo_dim, max_logo_dim, FilterType::Lanczos3).to_rgba8();
    let frame_w = resized.width() + pad * 2;
    let frame_h = resized.height() + pad * 2;
    let frame_x = (qr_size.saturating_sub(frame_w)) / 2;
    let frame_y = (qr_size.saturating_sub(frame_h)) / 2;

    for y in 0..frame_h {
        for x in 0..frame_w {
            if frame_x + x < qr_size && frame_y + y < qr_size {
                qr_img.put_pixel(frame_x + x, frame_y + y, bg);
            }
        }
    }

    let logo_x = frame_x + pad;
    let logo_y = frame_y + pad;
    for y in 0..resized.height() {
        for x in 0..resized.width() {
            let src = resized.get_pixel(x, y);
            let alpha = src[3] as f32 / 255.0;
            if alpha <= 0.0 {
                continue;
            }
            let dst = qr_img.get_pixel(logo_x + x, logo_y + y);
            let blend = |s: u8, d: u8| -> u8 {
                ((s as f32) * alpha + (d as f32) * (1.0 - alpha)).round() as u8
            };
            qr_img.put_pixel(
                logo_x + x,
                logo_y + y,
                Rgba([
                    blend(src[0], dst[0]),
                    blend(src[1], dst[1]),
                    blend(src[2], dst[2]),
                    255,
                ]),
            );
        }
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_valid_svg_for_url() {
        let svg = generate_qr_svg("https://cikinotools.dev", "M", "#111111", "#ffffff", true, 320)
            .expect("svg generation should succeed");
        assert!(svg.contains("<svg"));
        assert!(svg.contains("</svg>"));
        assert!(svg.contains("#111111"));
        assert!(svg.contains("#ffffff"));
    }

    #[test]
    fn generates_valid_png_signature() {
        let png = generate_qr_png("WIFI:T:WPA;S:Studio;P:secret123;;", "H", "#1c1917", "#faf8f5", true, 8, None)
            .expect("png generation should succeed");
        assert!(png.len() > 100);
        assert_eq!(&png[0..8], &[137, 80, 78, 71, 13, 10, 26, 10]);
    }

    #[test]
    fn rejects_empty_content_and_bad_hex() {
        assert!(generate_qr_svg("   ", "M", "#000000", "#ffffff", true, 256).is_err());
        assert!(generate_qr_svg("hello", "M", "not-a-color", "#ffffff", true, 256).is_err());
        assert!(generate_qr_svg("hello", "Z", "#000000", "#ffffff", true, 256).is_err());
    }
}
