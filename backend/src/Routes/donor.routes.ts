import { Router } from 'express';
import { donorController } from '../controllers/donor.controller';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Donor routes
router.get('/', donorController.getAllDonors);
router.get('/admin/my-donors', authMiddleware, donorController.getAdminDonors);
router.get('/:bloodGroup', donorController.getDonorsByBloodGroup);
router.post('/', authMiddleware, donorController.createDonor);
router.patch('/:id/availability', authMiddleware, donorController.updateDonorAvailability);
router.delete('/:id', authMiddleware, donorController.deleteDonor);

export default router;