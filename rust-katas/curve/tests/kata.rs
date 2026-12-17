use forge_support::Fp;
use kata_curve::{add, mul, neg, Point};
type F = Fp<97>;
const A: Fp<97> = Fp(2); // y^2 = x^3 + 2x + 3 over F_97
fn pt(x: u64, y: u64) -> Point<97> {
    Point::Affine { x: F::new(x), y: F::new(y) }
}
fn all() -> Vec<Point<97>> {
    let mut v = vec![Point::Infinity];
    for x in 0..97 {
        for y in 0..97 {
            let (fx, fy) = (F::new(x), F::new(y));
            if fy * fy == fx * fx * fx + A * fx + F::new(3) {
                v.push(pt(x, y));
            }
        }
    }
    v
}

#[test]
fn infinity_is_neutral() {
    let p = pt(3, 6);
    assert_eq!(add(A, p, Point::Infinity), p);
    assert_eq!(add(A, Point::Infinity, p), p);
    assert_eq!(neg(Point::<97>::Infinity), Point::Infinity);
}
#[test]
fn opposite_points_cancel() {
    for p in all() {
        assert_eq!(add(A, p, neg(p)), Point::Infinity);
    }
}
#[test]
fn doubling_and_chord() {
    assert_eq!(add(A, pt(3, 6), pt(3, 6)), pt(80, 10));
    assert_eq!(add(A, pt(80, 10), pt(3, 6)), pt(80, 87));
}
#[test]
fn closed_and_associative() {
    let pts = all();
    for (i, &p) in pts.iter().enumerate().step_by(7) {
        for &q in pts.iter().skip(i % 5).step_by(11) {
            assert!(pts.contains(&add(A, p, q)));
            for &r in pts.iter().step_by(13) {
                assert_eq!(add(A, add(A, p, q), r), add(A, p, add(A, q, r)));
            }
        }
    }
}
#[test]
fn scalar_multiplication() {
    let p = pt(3, 6);
    let mut acc = Point::Infinity;
    for k in 0..30 {
        assert_eq!(mul(A, k, p), acc, "{k} * P");
        acc = add(A, acc, p);
    }
    let n = all().len() as u64;
    for q in all() {
        assert_eq!(mul(A, n, q), Point::Infinity); // Lagrange
    }
    assert_eq!(mul(A, u64::MAX, p), mul(A, u64::MAX % n, p));
}
