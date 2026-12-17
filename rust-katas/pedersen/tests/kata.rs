use forge_support::Fp;
use kata_pedersen::*;
type G = Fp<23>;
type S = Fp<11>;
fn pp() -> Params<23> {
    Params { g: G::new(2), h: G::new(3) }
}

#[test]
fn lesson_numbers() {
    assert_eq!(commit(&pp(), S::new(5), S::new(7)), G::new(18));
    assert_eq!(commit(&pp(), S::new(2), S::new(3)), G::new(16));
}
#[test]
fn verify_accepts_only_the_right_opening() {
    let c = commit(&pp(), S::new(5), S::new(7));
    assert!(verify(&pp(), c, S::new(5), S::new(7)));
    assert!(!verify(&pp(), c, S::new(6), S::new(7)));
}
#[test]
fn homomorphic_sum() {
    let open = [(5, 7), (2, 3), (9, 10)];
    let cs: Vec<_> = open.iter().map(|&(m, r)| commit(&pp(), S::new(m), S::new(r))).collect();
    assert!(verify(&pp(), sum(&cs), S::new(16), S::new(20)));
    assert_eq!(sum::<23>(&[]), G::ONE);
}
#[test]
fn trapdoor_opens_to_anything() {
    let t = S::new(8); // 2^8 = 3 mod 23
    let (m, r) = (S::new(5), S::new(7));
    let c = commit(&pp(), m, r);
    for m2 in 0..11 {
        let r2 = equivocate(t, m, r, S::new(m2)).unwrap();
        assert!(verify(&pp(), c, S::new(m2), r2));
    }
    assert_eq!(equivocate(S::ZERO, m, r, S::ONE), None);
}
