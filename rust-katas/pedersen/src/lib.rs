//! Kata 4 — Pedersen commitments in the order-Q subgroup of F_P^*.
//! Group elements are Fp<P>; messages and randomness are exponents, so they are Fp<Q>.
use forge_support::Fp;

#[derive(Clone, Copy)]
pub struct Params<const P: u64> {
    pub g: Fp<P>,
    pub h: Fp<P>,
}

/// g^m * h^r
pub fn commit<const P: u64, const Q: u64>(pp: &Params<P>, m: Fp<Q>, r: Fp<Q>) -> Fp<P> {
    todo!()
}

pub fn verify<const P: u64, const Q: u64>(pp: &Params<P>, c: Fp<P>, m: Fp<Q>, r: Fp<Q>) -> bool {
    todo!()
}

/// Commitment to the sum of the hidden messages, without opening anything.
pub fn sum<const P: u64>(commitments: &[Fp<P>]) -> Fp<P> {
    todo!()
}

/// Someone who knows t with h = g^t can open c = commit(m, r) to any m2. Return the r2 to use.
/// None if t is zero.
pub fn equivocate<const Q: u64>(t: Fp<Q>, m: Fp<Q>, r: Fp<Q>, m2: Fp<Q>) -> Option<Fp<Q>> {
    todo!()
}
