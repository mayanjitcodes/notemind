import mongoose from 'mongoose'
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/note_app')
const db = mongoose.connection
db.on('connected', () => console.log('Connected to MongoDB'))
db.on('error', (e) => console.log('MongoDB error:', e.message))
export default db
