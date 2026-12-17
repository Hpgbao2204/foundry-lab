use forge_support::Fp;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Proof<const P: u64, const Q: u64> {
    pub t: Fp<P>,
    pub s: Fp<Q>,
}

pub fn toy_hash<const Q: u64>(parts: &[u64]) -> Fp<Q> {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in parts.iter().flat_map(|p| p.to_le_bytes()) {
        h = (h ^ b as u64).wrapping_mul(0x100000001b3);
    }
    // mix the high bits down, otherwise similar messages often collide mod Q
    h = (h ^ (h >> 33)).wrapping_mul(0xff51afd7ed558ccd);
    Fp::new(h ^ (h >> 33))
}

pub fn challenge<const P: u64, const Q: u64>(g: Fp<P>, y: Fp<P>, t: Fp<P>, msg: u64) -> Fp<Q> {
    toy_hash(&[g.0, y.0, t.0, msg])
}

pub fn prove<const P: u64, const Q: u64>(g: Fp<P>, x: Fp<Q>, k: Fp<Q>, msg: u64) -> Proof<P, Q> {
    let y = g.pow(x.0);
    let t = g.pow(k.0);
    let c: Fp<Q> = challenge(g, y, t, msg);
    Proof { t, s: k + c * x }
}

pub fn verify<const P: u64, const Q: u64>(g: Fp<P>, y: Fp<P>, msg: u64, proof: &Proof<P, Q>) -> bool {
    let c: Fp<Q> = challenge(g, y, proof.t, msg);
    g.pow(proof.s.0) == proof.t * y.pow(c.0)
}

pub fn extract<const Q: u64>(c1: Fp<Q>, s1: Fp<Q>, c2: Fp<Q>, s2: Fp<Q>) -> Option<Fp<Q>> {
    Some((s1 - s2) * (c1 - c2).inv()?)
}

pub fn simulate<const P: u64, const Q: u64>(g: Fp<P>, y: Fp<P>, c: Fp<Q>, s: Fp<Q>) -> Fp<P> {
    g.pow(s.0) * y.pow((-c).0) // y has order Q, so y^(Q - c) = y^(-c)
}
