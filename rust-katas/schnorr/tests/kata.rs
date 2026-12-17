use forge_support::Fp;
use kata_schnorr::*;
// 2039 = 2 * 1019 + 1, and 4 generates the subgroup of prime order 1019.
type G = Fp<2039>;
type S = Fp<1019>;
const GEN: G = Fp(4);

#[test]
fn honest_proofs_verify() {
    for x in [1, 6, 500, 1018] {
        let y = GEN.pow(x);
        for k in [1, 77, 1000] {
            assert!(verify(GEN, y, 42, &prove(GEN, S::new(x), S::new(k), 42)));
        }
    }
}
#[test]
fn wrong_message_or_key_fails() {
    let proof = prove(GEN, S::new(6), S::new(77), 42);
    assert!(!verify(GEN, GEN.pow(6), 43, &proof));
    assert!(!verify(GEN, GEN.pow(7), 42, &proof));
}
#[test]
fn challenge_binds_everything() {
    let (y, t) = (GEN.pow(6), GEN.pow(77));
    let c: S = challenge(GEN, y, t, 1);
    assert_eq!(c, toy_hash(&[4, y.0, t.0, 1]));
    assert_ne!(c, challenge(GEN, GEN.pow(7), t, 1));
    assert_ne!(c, challenge(GEN, y, GEN.pow(78), 1));
}
#[test]
fn nonce_reuse_leaks_the_key() {
    let (x, k) = (S::new(123), S::new(456));
    let y = GEN.pow(x.0);
    let (p1, p2) = (prove(GEN, x, k, 1), prove(GEN, x, k, 2));
    assert_eq!(p1.t, p2.t);
    let (c1, c2): (S, S) = (challenge(GEN, y, p1.t, 1), challenge(GEN, y, p2.t, 2));
    assert_eq!(extract(c1, p1.s, c2, p2.s), Some(x));
    assert_eq!(extract(c1, p1.s, c1, p1.s), None);
}
#[test]
fn simulator_needs_no_secret() {
    let y = GEN.pow(321);
    for (c, s) in [(0, 5), (1, 3), (700, 900)] {
        let (c, s) = (S::new(c), S::new(s));
        let t = simulate(GEN, y, c, s);
        assert_eq!(GEN.pow(s.0), t * y.pow(c.0));
    }
}
