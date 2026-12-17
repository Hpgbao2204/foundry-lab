use forge_support::Fp;
use kata_poly::{eval, interpolate_at, mul};
type F = Fp<97>;
fn p(c: &[u64]) -> Vec<F> {
    c.iter().map(|&x| F::new(x)).collect()
}

#[test]
fn eval_by_horner() {
    assert_eq!(eval(&p(&[2, 3, 1]), F::new(5)), F::new(42)); // 25 + 15 + 2
    assert_eq!(eval(&p(&[]), F::new(5)), F::ZERO);
}
#[test]
fn product() {
    assert_eq!(mul(&p(&[1, 1]), &p(&[1, 2, 1])), p(&[1, 3, 3, 1]));
    assert_eq!(mul(&p(&[]), &p(&[1, 2])), p(&[]));
}
#[test]
fn product_agrees_with_evaluation() {
    let (a, b) = (p(&[3, 0, 5, 7]), p(&[11, 2, 13]));
    let c = mul(&a, &b);
    for x in 0..97 {
        let x = F::new(x);
        assert_eq!(eval(&c, x), eval(&a, x) * eval(&b, x));
    }
}
#[test]
fn shamir_secret_from_three_shares() {
    let f = p(&[42, 7, 19]);
    let shares: Vec<_> = [2, 5, 11].iter().map(|&x| (F::new(x), eval(&f, F::new(x)))).collect();
    assert_eq!(interpolate_at(&shares, F::ZERO), Some(F::new(42)));
}
#[test]
fn duplicate_x_is_rejected() {
    let pts = [(F::new(1), F::new(2)), (F::new(1), F::new(3))];
    assert_eq!(interpolate_at(&pts, F::ZERO), None);
}
