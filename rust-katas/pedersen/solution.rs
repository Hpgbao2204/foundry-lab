use forge_support::Fp;

#[derive(Clone, Copy)]
pub struct Params<const P: u64> {
    pub g: Fp<P>,
    pub h: Fp<P>,
}

pub fn commit<const P: u64, const Q: u64>(pp: &Params<P>, m: Fp<Q>, r: Fp<Q>) -> Fp<P> {
    pp.g.pow(m.0) * pp.h.pow(r.0)
}

pub fn verify<const P: u64, const Q: u64>(pp: &Params<P>, c: Fp<P>, m: Fp<Q>, r: Fp<Q>) -> bool {
    commit(pp, m, r) == c
}

pub fn sum<const P: u64>(commitments: &[Fp<P>]) -> Fp<P> {
    commitments.iter().fold(Fp::ONE, |acc, &c| acc * c)
}

pub fn equivocate<const Q: u64>(t: Fp<Q>, m: Fp<Q>, r: Fp<Q>, m2: Fp<Q>) -> Option<Fp<Q>> {
    // m + t r = m2 + t r2
    Some(r + (m - m2) * t.inv()?)
}
