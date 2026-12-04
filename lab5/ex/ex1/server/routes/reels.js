import { Router } from 'express'
import mongoose from 'mongoose'
import { Reel } from '../models/Reel.js'

export function createReelRouter(ReelModel = Reel) {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const reels = await ReelModel.find().sort({ createdAt: 1 }).lean()
      res.json(reels)
    } catch (error) { next(error) }
  })

  router.patch('/:id/endorse', async (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: { code: 'INVALID_REEL_ID', message: 'Reel id must be a valid MongoDB ObjectId.' } })
    }

    try {
      const updatedReel = await ReelModel.findByIdAndUpdate(
        req.params.id,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true },
      )
      if (!updatedReel) {
        return res.status(404).json({ error: { code: 'REEL_NOT_FOUND', message: 'Reel not found.' } })
      }
      return res.json({ _id: updatedReel._id, endorsements: updatedReel.endorsements })
    } catch (error) { return next(error) }
  })

  return router
}

export default createReelRouter()
