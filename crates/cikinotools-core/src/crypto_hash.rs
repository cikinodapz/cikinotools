use serde::Serialize;
use sha2::{Digest, Sha256, Sha512};
use uuid::Uuid;

#[derive(Debug, Serialize)]
pub struct HashDigestResult {
    pub sha256: String,
    pub sha512: String,
    pub blake3: String,
    pub byte_length: usize,
}

#[derive(Debug, Serialize)]
pub struct PasswordResult {
    pub password: String,
    pub entropy_bits: f64,
    pub pool_size: usize,
}

pub fn hash_bytes(data: &[u8]) -> HashDigestResult {
    let sha256 = hex::encode(Sha256::digest(data));
    let sha512 = hex::encode(Sha512::digest(data));
    let blake3 = blake3::hash(data).to_hex().to_string();

    HashDigestResult {
        sha256,
        sha512,
        blake3,
        byte_length: data.len(),
    }
}

pub fn generate_uuids(version: &str, count: usize) -> Result<Vec<String>, String> {
    let clamped = count.clamp(1, 50);
    let mut list = Vec::with_capacity(clamped);

    match version.to_lowercase().as_str() {
        "v4" => {
            for _ in 0..clamped {
                list.push(Uuid::new_v4().to_string());
            }
        }
        "v7" => {
            for _ in 0..clamped {
                list.push(Uuid::now_v7().to_string());
            }
        }
        other => return Err(format!("Unsupported UUID version: {other}")),
    }

    Ok(list)
}

pub fn generate_password(
    length: usize,
    use_upper: bool,
    use_lower: bool,
    use_digits: bool,
    use_symbols: bool,
    exclude_ambiguous: bool,
) -> Result<PasswordResult, String> {
    let len = length.clamp(4, 128);
    let mut pool = String::new();

    if use_upper {
        pool.push_str(if exclude_ambiguous {
            "ABCDEFGHJKLMNPQRSTUVWXYZ"
        } else {
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        });
    }
    if use_lower {
        pool.push_str(if exclude_ambiguous {
            "abcdefghijkmnopqrstuvwxyz"
        } else {
            "abcdefghijklmnopqrstuvwxyz"
        });
    }
    if use_digits {
        pool.push_str(if exclude_ambiguous {
            "23456789"
        } else {
            "0123456789"
        });
    }
    if use_symbols {
        pool.push_str("!@#$%^&*()-_=+[]{}|;:,.<>?");
    }

    let chars: Vec<char> = pool.chars().collect();
    if chars.is_empty() {
        return Err("Select at least one character group".to_string());
    }

    let pool_size = chars.len();
    // Rejection sampling avoids modulo bias across the character pool.
    let limit = 256 - (256 % pool_size);
    let mut out = String::with_capacity(len);
    let mut buf = [0u8; 64];

    while out.len() < len {
        getrandom::getrandom(&mut buf).map_err(|e| format!("CSPRNG failed: {e}"))?;
        for &byte in &buf {
            if (byte as usize) < limit {
                out.push(chars[(byte as usize) % pool_size]);
                if out.len() == len {
                    break;
                }
            }
        }
    }

    let entropy_bits = (len as f64) * (pool_size as f64).log2();
    Ok(PasswordResult {
        password: out,
        entropy_bits: (entropy_bits * 10.0).round() / 10.0,
        pool_size,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hashes_empty_and_known_input() {
        let empty = hash_bytes(b"");
        assert_eq!(
            empty.sha256,
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );
        assert_eq!(
            empty.blake3,
            "af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262"
        );
    }

    #[test]
    fn generates_v4_and_v7_uuids() {
        let v4 = generate_uuids("v4", 3).unwrap();
        assert_eq!(v4.len(), 3);
        assert_eq!(v4[0].len(), 36);

        let v7 = generate_uuids("v7", 2).unwrap();
        assert_eq!(v7.len(), 2);
        assert_eq!(&v7[0][14..15], "7");
    }

    #[test]
    fn generates_password_with_expected_length_and_entropy() {
        let res = generate_password(20, true, true, true, false, true).unwrap();
        assert_eq!(res.password.len(), 20);
        assert!(!res.password.contains('0'));
        assert!(!res.password.contains('O'));
        assert!(res.entropy_bits > 100.0);
    }
}
