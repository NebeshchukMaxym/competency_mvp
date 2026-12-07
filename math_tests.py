"""Run without Django: python -m unittest -v math_tests"""
import math
import unittest
from assessment.decision_methods import DecisionError, ahp_priority, topsis, vikor

X = [[82, 75, 30], [74, 90, 35], [88, 70, 28]]
W = [0.5, 0.3, 0.2]
D = ["benefit", "benefit", "cost"]


class DecisionsTest(unittest.TestCase):
    def test_ahp_recover_weights_from_consistent_matrix(self):
        matrix = [[1, 5 / 3, 5 / 2], [3 / 5, 1, 3 / 2], [2 / 5, 2 / 3, 1]]
        result = ahp_priority(matrix)
        for got, expected in zip(result.weights, W):
            self.assertAlmostEqual(got, expected, places=9)
        self.assertLess(result.cr, 1e-8)
        self.assertTrue(result.is_consistent)

    def test_topsis_reference_from_report(self):
        result = topsis(X, W, D)
        for got, expected in zip(result.scores, [0.47135172, 0.44001202, 0.55998798]):
            self.assertAlmostEqual(got, expected, places=7)
        self.assertEqual(result.ranks, [2, 3, 1])

    def test_vikor_reference_from_report(self):
        result = vikor(X, W, D, 0.5)
        for got, expected in zip(result.s, [0.4964285714, 0.7, 0.3]):
            self.assertAlmostEqual(got, expected, places=6)
        for got, expected in zip(result.r, [0.225, 0.5, 0.3]):
            self.assertAlmostEqual(got, expected, places=6)
        for got, expected in zip(result.q, [0.245535714, 1.0, 0.136363636]):
            self.assertAlmostEqual(got, expected, places=4)
        self.assertEqual(result.ranks, [2, 3, 1])

    def test_cost_direction_matters(self):
        data = [[90, 20], [80, 40]]
        self.assertEqual(topsis(data, [0.5, 0.5], ["benefit", "cost"]).ranks, [1, 2])
        self.assertEqual(vikor(data, [0.5, 0.5], ["benefit", "cost"]).ranks, [1, 2])

    def test_all_equal_has_ties_and_no_division_by_zero(self):
        data = [[0, 70], [0, 70], [0, 70]]
        t = topsis(data, [0.5, 0.5], ["benefit", "cost"])
        v = vikor(data, [0.5, 0.5], ["benefit", "cost"])
        self.assertEqual(t.ranks, [1, 1, 1])
        self.assertEqual(v.ranks, [1, 1, 1])
        self.assertEqual(v.q, [0, 0, 0])
        self.assertEqual(v.compromise_indices, [0, 1, 2])

    def test_invalid_inputs(self):
        with self.assertRaises(DecisionError):
            topsis([[1, 2]], [0.5, 0.5], ["benefit", "cost"])
        with self.assertRaises(DecisionError):
            topsis([[1, 2], [3, math.nan]], [0.5, 0.5], ["benefit", "cost"])
        with self.assertRaises(DecisionError):
            vikor([[1, 2], [3, 4]], [0, 0], ["benefit", "cost"])
        with self.assertRaises(DecisionError):
            vikor([[1, 2], [3, 4]], [1, 1], ["benefit", "cost"], 1.5)
        with self.assertRaises(DecisionError):
            ahp_priority([[1, 3], [3, 1]])


if __name__ == "__main__":
    unittest.main()
