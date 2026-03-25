import { Request, Response, Router } from 'express';
import { generateId, kycRequests } from '../models/database.js';
import type { DocumentType, KycRequestStatus } from '../models/types.js';
import { findUserById, formatDateTime, sanitizeUser, updateUserKycStatus } from '../utils.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const { status = 'all', search = '' } = req.query;
    const keyword = String(search).toLowerCase().trim();

    const requests = kycRequests
      .map((request) => {
        const user = findUserById(request.userId);
        return {
          ...request,
          email: user?.email ?? '',
          phone: user?.phone ?? '',
        };
      })
      .filter((request) => (status === 'all' ? true : request.status === status))
      .filter((request) => {
        if (!keyword) {
          return true;
        }

        return (
          request.username.toLowerCase().includes(keyword) ||
          request.email.toLowerCase().includes(keyword) ||
          request.phone.toLowerCase().includes(keyword) ||
          request.documentNumber.toLowerCase().includes(keyword)
        );
      })
      .sort((left, right) => right.submittedAt.localeCompare(left.submittedAt));

    res.json({
      success: true,
      requests,
      total: requests.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/submit', (req: Request, res: Response) => {
  try {
    const {
      userId,
      documentType = 'id_card',
      documentNumber,
      frontImage,
      backImage,
      selfieImage,
    } = req.body as Partial<{
      userId: string;
      documentType: DocumentType;
      documentNumber: string;
      frontImage: string;
      backImage: string;
      selfieImage: string;
    }>;

    if (!userId || !frontImage || !backImage) {
      return res.status(400).json({ success: false, message: 'Missing required KYC fields' });
    }

    const user = findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const existingPendingRequest = kycRequests.find(
      (request) => request.userId === userId && request.status === 'pending',
    );
    if (existingPendingRequest) {
      return res.status(400).json({ success: false, message: 'A pending KYC request already exists' });
    }

    const newRequest = {
      id: generateId('KYC'),
      userId,
      username: user.username,
      documentType,
      documentNumber: documentNumber?.trim() || `DOC-${Date.now()}`,
      frontImage,
      backImage,
      selfieImage: selfieImage || '',
      status: 'pending' as const,
      submittedAt: formatDateTime(),
    };

    kycRequests.unshift(newRequest);
    user.kyc = 'pending';

    res.status(201).json({
      success: true,
      message: 'KYC submitted successfully',
      request: {
        ...newRequest,
        email: user.email,
        phone: user.phone,
      },
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/:id/review', (req: Request, res: Response) => {
  try {
    const {
      status,
      rejectionReason,
      reviewedBy,
    } = req.body as Partial<{
      status: KycRequestStatus;
      rejectionReason: string;
      reviewedBy: string;
    }>;

    if (status !== 'verified' && status !== 'rejected') {
      return res.status(400).json({ success: false, message: 'Invalid review status' });
    }

    const request = kycRequests.find((entry) => entry.id === req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'KYC request not found' });
    }

    request.status = status;
    request.reviewedAt = formatDateTime();
    request.reviewedBy = reviewedBy || 'Admin';
    request.rejectionReason = status === 'rejected' ? rejectionReason || 'Rejected by admin' : undefined;

    const user = updateUserKycStatus(request.userId, status === 'verified' ? 'verified' : 'rejected');

    res.json({
      success: true,
      message: `KYC ${status === 'verified' ? 'approved' : 'rejected'} successfully`,
      request,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export const kycRouter = router;
