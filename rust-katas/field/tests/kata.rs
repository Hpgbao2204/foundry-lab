use kata_field::Fp;
type F7 = Fp<7>;
type Big = Fp<2305843009213693951>; // 2^61 - 1

#[test]
fn new_reduces() {
    assert_eq!(F7::new(15).value(), 1);
    assert_eq!(F7::new(7).value(), 0);
}
#[test]
fn add_and_sub_wrap_around() {
    assert_eq!((F7::new(5) + F7::new(4)).value(), 2);
    assert_eq!((F7::new(2) - F7::new(5)).value(), 4);
}
#[test]
fn mul_does_not_overflow() {
    let a = Big::new(2305843009213693950); // -1
    assert_eq!((a * a).value(), 1);
}
#[test]
fn pow_matches_repeated_multiplication() {
    let mut acc = F7::new(1);
    for e in 0..20 {
        assert_eq!(F7::new(3).pow(e), acc, "3^{e}");
        acc = acc * F7::new(3);
    }
}
#[test]
fn pow_is_fast() {
    assert_eq!(Big::new(5).pow(2305843009213693950).value(), 1); // Fermat
}
#[test]
fn inverse() {
    assert_eq!(F7::new(0).inv(), None);
    for a in 1..7 {
        assert_eq!((F7::new(a) * F7::new(a).inv().unwrap()).value(), 1);
    }
}
