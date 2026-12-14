import unittest
from tempfile import TemporaryDirectory
from pathlib import Path

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import lab


class Experiment(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.file = Path(temp.name)/'test.parquet'

    def test_cutoff(self):
        pq.write_table(pa.table(dict(job=[0]*3, minute=[5,60,65],
                                    cpu=[10,30,99], ram=[15,25,99])), self.file)
        self.assertEqual([v[0] for v in lab.aggregate(self.file).values()], [0,20,20,10])

    def test_control_has_identical_inputs(self):
        y,_ = lab.simulate(self.file, True)
        before = self.file.read_bytes()
        control,_ = lab.simulate(self.file, False)
        self.assertEqual(before, self.file.read_bytes())
        self.assertTrue((y != control).any())

    def test_baseline_and_grid(self):
        for mode in [True, False]:
            small, large = lab.experiment(self.file, mode)['models']
            for model in [small, large]:
                a = np.array(model['grid']).reshape(18,18,9)
                self.assertTrue(((0 <= a) & (a <= 1)).all())
                self.assertTrue(0 <= model['ap'] <= 1)
                self.assertEqual(bool(np.any(np.diff(a, axis=2))), model is large)

    def test_local_explanations(self):
        for linked in (True, False):
            model = lab.experiment(self.file, linked)['models'][1]
            logit = np.array(model['effects']).sum(axis=1)
            np.testing.assert_allclose(1/(1+np.exp(-logit)), model['grid'], atol=.000006)
