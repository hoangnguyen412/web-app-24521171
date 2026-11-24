import app from './app.js'

const port = Number(process.env.PORT) || 3001

app.listen(port, () => {
  console.log(`Exercise 3 API listening on port ${port}`)
})
