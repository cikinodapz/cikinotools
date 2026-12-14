pub mod crypto_hash;
pub mod image_ops;
pub mod qr;

use base64::{engine::general_purpose::STANDARD, Engine as _};
use serde::Serialize;
use wasm_bindgen::prelude::*;

#[derive(Serialize)]
struct WasmImageOutput {
    meta: image_ops::ProcessedImageMeta,
    base64: String,
}

#[wasm_bindgen]
pub fn generate_qr_svg(
    content: &str,
    ec_level: &str,
    fg_hex: &str,
    bg_hex: &str,
    quiet_zone: bool,
    min_dim: u32,
) -> Result<String, JsValue> {
    qr::generate_qr_svg(content, ec_level, fg_hex, bg_hex, quiet_zone, min_dim)
        .map_err(|e| JsValue::from_str(&e))
}

#[wasm_bindgen]
pub fn generate_qr_png(
    content: &str,
    ec_level: &str,
    fg_hex: &str,
    bg_hex: &str,
    quiet_zone: bool,
    scale: u32,
    logo_bytes: Option<Vec<u8>>,
) -> Result<Vec<u8>, JsValue> {
    qr::generate_qr_png(
        content,
        ec_level,
        fg_hex,
        bg_hex,
        quiet_zone,
        scale,
        logo_bytes.as_deref(),
    )
    .map_err(|e| JsValue::from_str(&e))
}

#[wasm_bindgen]
pub fn process_image_wasm(
    input: &[u8],
    format: &str,
    quality: u8,
    max_width: Option<u32>,
    max_height: Option<u32>,
) -> Result<JsValue, JsValue> {
    let opts = image_ops::ImageProcessOptions {
        format: format.to_string(),
        quality,
        max_width,
        max_height,
    };
    let processed = image_ops::process_image(input, &opts).map_err(|e| JsValue::from_str(&e))?;
    let payload = WasmImageOutput {
        meta: processed.meta,
        base64: STANDARD.encode(&processed.bytes),
    };
    serde_wasm_bindgen::to_value(&payload).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn hash_bytes_wasm(data: &[u8]) -> Result<JsValue, JsValue> {
    let result = crypto_hash::hash_bytes(data);
    serde_wasm_bindgen::to_value(&result).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn generate_uuids_wasm(version: &str, count: usize) -> Result<JsValue, JsValue> {
    let list = crypto_hash::generate_uuids(version, count).map_err(|e| JsValue::from_str(&e))?;
    serde_wasm_bindgen::to_value(&list).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn generate_password_wasm(
    length: usize,
    use_upper: bool,
    use_lower: bool,
    use_digits: bool,
    use_symbols: bool,
    exclude_ambiguous: bool,
) -> Result<JsValue, JsValue> {
    let res = crypto_hash::generate_password(
        length,
        use_upper,
        use_lower,
        use_digits,
        use_symbols,
        exclude_ambiguous,
    )
    .map_err(|e| JsValue::from_str(&e))?;
    serde_wasm_bindgen::to_value(&res).map_err(|e| JsValue::from_str(&e.to_string()))
}
