import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import api, { errMsg } from '../api'
import { useAuth } from '../context/ContextProvider'
import AuthForm from '../components/AuthForm'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const onSubmit = async (v) => {
    try {
      const { data } = await api.post('/auth/login', v)
      localStorage.setItem('token', data.token)
      login(data.user)
      navigate('/')
    } catch (e) { toast.error(errMsg(e)) }
  }
  return <AuthForm title="Welcome back" subtitle="Log in to your notes" button="Login" onSubmit={onSubmit}
    fields={[['email', 'Email', 'email'], ['password', 'Password', 'password']]} footer={["Don't have an account?", 'Register', '/register']} />
}
