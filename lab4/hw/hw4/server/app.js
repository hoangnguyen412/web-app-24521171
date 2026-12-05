import express from 'express'
import { app as swipeApp } from './swipe/app.js'
import { app as appealApp } from './appeals/app.js'

export const app = express()
// Preserve the original endpoint contracts and each module's parser/error handling.
app.use((req, res, next) => {
  if (/^\/api\/(profiles|swipes|swipe)(\/|$)/.test(req.path)) return swipeApp(req, res, next)
  next()
})
app.use(appealApp)
