import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api, { errMsg } from '../api'
import AuthForm from '../components/AuthForm'

export default function Signup() {
  const navigate = useNavigate()
  const onSubmit = async (v) => {
    try { await api.post('/auth/register', v); toast.success('Account created! Please log in.'); navigate('/login') }
    catch (e) { toast.error(errMsg(e)) }
  }
  return <AuthForm title="Create account" subtitle="Start capturing smarter notes" button="Sign up" onSubmit={onSubmit}
    fields={[['name', 'Name', 'text'], ['email', 'Email', 'email'], ['password', 'Password (6+ chars)', 'password']]} footer={['Already have an account?', 'Login', '/login']} />
}
