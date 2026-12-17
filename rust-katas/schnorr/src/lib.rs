//! Kata 5 — Schnorr proofs, made non-interactive, and the two classic attacks.
use forge_support::Fp;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Proof<const P: u64, const Q: u64> {
    pub t: Fp<P>,
    pub s: Fp<Q>,
}

/// Toy hash (FNV-1a with a final mix) — NOT secure, but enough to learn the structure.
pub fn toy_hash<const Q: u64>(parts: &[u64]) -> Fp<Q> {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in parts.iter().flat_map(|p| p.to_le_bytes()) {
        h = (h ^ b as u64).wrapping_mul(0x100000001b3);
    }
    // mix the high bits down, otherwise similar messages often collide mod Q
    h = (h ^ (h >> 33)).wrapping_mul(0xff51afd7ed558ccd);
    Fp::new(h ^ (h >> 33))
}

/// Strong Fiat–Shamir: hash g, y, t and the message, in this order.
pub fn challenge<const P: u64, const Q: u64>(g: Fp<P>, y: Fp<P>, t: Fp<P>, msg: u64) -> Fp<Q> {
    todo!()
}

/// `k` is the secret nonce.
pub fn prove<const P: u64, const Q: u64>(g: Fp<P>, x: Fp<Q>, k: Fp<Q>, msg: u64) -> Proof<P, Q> {
    todo!()
}

pub fn verify<const P: u64, const Q: u64>(g: Fp<P>, y: Fp<P>, msg: u64, proof: &Proof<P, Q>) -> bool {
    todo!()
}

/// Two accepting transcripts (c1, s1), (c2, s2) with the same t leak x. None if c1 = c2.
pub fn extract<const Q: u64>(c1: Fp<Q>, s1: Fp<Q>, c2: Fp<Q>, s2: Fp<Q>) -> Option<Fp<Q>> {
    todo!()
}

/// Simulator: given c and s chosen in advance, return t with g^s = t * y^c.
pub fn simulate<const P: u64, const Q: u64>(g: Fp<P>, y: Fp<P>, c: Fp<Q>, s: Fp<Q>) -> Fp<P> {
    todo!()
}
