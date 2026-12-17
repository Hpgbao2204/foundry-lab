use forge_support::Fp;
use kata_sumcheck::*;
type F = Fp<17>;
fn v(xs: &[u64]) -> Vec<F> {
    xs.iter().map(|&x| F::new(x)).collect()
}
// g(x1, x2) = 2 x1 x2 + x1 + 3 x2 + 1, the polynomial of the lesson
fn table() -> Vec<F> {
    v(&[1, 4, 2, 7])
}

#[test]
fn first_message_is_the_lesson_line() {
    assert_eq!(round_message(&table()), (F::new(5), F::new(9))); // 4X + 5
}
#[test]
fn fold_fixes_the_first_variable() {
    // g(4, X) = 11 X + 5: values 5 and 16
    assert_eq!(fold(&table(), F::new(4)), v(&[5, 16]));
}
#[test]
fn honest_run_is_accepted() {
    let r = v(&[4, 2]);
    let msgs = prove(&table(), &r);
    assert_eq!(msgs, vec![(F::new(5), F::new(9)), (F::new(5), F::new(16))]);
    assert!(verify(F::new(14), &msgs, &r, F::new(10)));
}
#[test]
fn wrong_claims_are_rejected() {
    let r = v(&[4, 2]);
    let msgs = prove(&table(), &r);
    assert!(!verify(F::new(15), &msgs, &r, F::new(10)));
    assert!(!verify(F::new(14), &msgs, &r, F::new(11)));
    assert!(!verify(F::new(14), &msgs[..1], &r, F::new(10)));
}
#[test]
fn ten_variables() {
    type B = Fp<2305843009213693951>;
    let t: Vec<B> = (0..1024u64).map(|i| B::new(i * i + 3)).collect();
    let claim = t.iter().fold(B::ZERO, |a, &b| a + b);
    let r: Vec<B> = (0..10u64).map(|i| B::new(987_654_321 * (i + 1))).collect();
    let msgs = prove(&t, &r);
    let last = r.iter().fold(t.clone(), |t, &x| fold(&t, x));
    assert_eq!(last.len(), 1);
    assert!(verify(claim, &msgs, &r, last[0]));
    assert!(!verify(claim + B::ONE, &msgs, &r, last[0]));
}
