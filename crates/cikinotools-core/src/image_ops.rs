use image::codecs::jpeg::JpegEncoder;
use image::codecs::png::{CompressionType, FilterType as PngFilterType, PngEncoder};
use image::codecs::webp::WebPEncoder;
use image::imageops::FilterType;
use image::{ColorType, ImageEncoder};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
pub struct ImageProcessOptions {
    pub format: String,
    pub quality: u8,
    pub max_width: Option<u32>,
    pub max_height: Option<u32>,
}

#[derive(Debug, Serialize)]
pub struct ProcessedImageMeta {
    pub original_width: u32,
    pub original_height: u32,
    pub width: u32,
    pub height: u32,
    pub original_size: usize,
    pub output_size: usize,
    pub format: String,
    pub mime_type: String,
}

pub struct ProcessedImage {
    pub bytes: Vec<u8>,
    pub meta: ProcessedImageMeta,
}

pub fn process_image(input: &[u8], opts: &ImageProcessOptions) -> Result<ProcessedImage, String> {
    if input.is_empty() {
        return Err("Image file is empty".to_string());
    }

    // Re-encoding decoded pixel buffers strips EXIF, GPS, and camera metadata.
    let img = image::load_from_memory(input)
        .map_err(|e| format!("Unsupported or corrupted image file: {e}"))?;

    let original_width = img.width();
    let original_height = img.height();

    let resized = match (opts.max_width, opts.max_height) {
        (Some(mw), Some(mh)) if mw > 0 && mh > 0 => {
            if original_width > mw || original_height > mh {
                img.resize(mw, mh, FilterType::Lanczos3)
            } else {
                img
            }
        }
        (Some(mw), None) if mw > 0 && original_width > mw => {
            img.resize(mw, u32::MAX, FilterType::Lanczos3)
        }
        (None, Some(mh)) if mh > 0 && original_height > mh => {
            img.resize(u32::MAX, mh, FilterType::Lanczos3)
        }
        _ => img,
    };

    let width = resized.width();
    let height = resized.height();
    let mut output_bytes: Vec<u8> = Vec::new();
    let normalized_format = opts.format.to_lowercase();

    let (canonical_format, mime_type) = match normalized_format.as_str() {
        "jpeg" | "jpg" => {
            let quality = opts.quality.clamp(10, 100);
            let rgb = resized.to_rgb8();
            let mut encoder = JpegEncoder::new_with_quality(&mut output_bytes, quality);
            encoder
                .encode(rgb.as_raw(), width, height, ColorType::Rgb8.into())
                .map_err(|e| format!("JPEG encoding failed: {e}"))?;
            ("jpeg".to_string(), "image/jpeg".to_string())
        }
        "png" => {
            let rgba = resized.to_rgba8();
            let encoder = PngEncoder::new_with_quality(
                &mut output_bytes,
                CompressionType::Best,
                PngFilterType::Adaptive,
            );
            encoder
                .write_image(rgba.as_raw(), width, height, ColorType::Rgba8.into())
                .map_err(|e| format!("PNG encoding failed: {e}"))?;
            ("png".to_string(), "image/png".to_string())
        }
        "webp" => {
            let rgba = resized.to_rgba8();
            let encoder = WebPEncoder::new_lossless(&mut output_bytes);
            encoder
                .encode(rgba.as_raw(), width, height, image::ExtendedColorType::Rgba8)
                .map_err(|e| format!("WebP encoding failed: {e}"))?;
            ("webp".to_string(), "image/webp".to_string())
        }
        other => return Err(format!("Unsupported target format: {other}")),
    };

    let output_size = output_bytes.len();
    Ok(ProcessedImage {
        bytes: output_bytes,
        meta: ProcessedImageMeta {
            original_width,
            original_height,
            width,
            height,
            original_size: input.len(),
            output_size,
            format: canonical_format,
            mime_type,
        },
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use image::{ImageBuffer, Rgba};
    use std::io::Cursor;

    fn sample_png_bytes(w: u32, h: u32) -> Vec<u8> {
        let img = ImageBuffer::from_fn(w, h, |x, y| {
            Rgba([(x % 255) as u8, (y % 255) as u8, 128, 255])
        });
        let mut cursor = Cursor::new(Vec::new());
        image::DynamicImage::ImageRgba8(img)
            .write_to(&mut cursor, image::ImageFormat::Png)
            .unwrap();
        cursor.into_inner()
    }

    #[test]
    fn resizes_and_converts_to_jpeg() {
        let png = sample_png_bytes(400, 200);
        let result = process_image(
            &png,
            &ImageProcessOptions {
                format: "jpeg".to_string(),
                quality: 80,
                max_width: Some(200),
                max_height: None,
            },
        )
        .expect("jpeg conversion should succeed");

        assert_eq!(result.meta.original_width, 400);
        assert_eq!(result.meta.width, 200);
        assert_eq!(result.meta.height, 100);
        assert_eq!(result.meta.mime_type, "image/jpeg");
        assert_eq!(&result.bytes[0..2], &[0xFF, 0xD8]);
    }

    #[test]
    fn converts_to_lossless_webp() {
        let png = sample_png_bytes(64, 64);
        let result = process_image(
            &png,
            &ImageProcessOptions {
                format: "webp".to_string(),
                quality: 85,
                max_width: None,
                max_height: None,
            },
        )
        .expect("webp conversion should succeed");

        assert_eq!(result.meta.format, "webp");
        assert_eq!(&result.bytes[0..4], b"RIFF");
        assert_eq!(&result.bytes[8..12], b"WEBP");
    }
}
