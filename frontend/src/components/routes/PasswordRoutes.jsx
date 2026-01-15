import axios from "axios";
const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000"


export const forgotPassword = async (email) => {
    const response = await axios.post(`${apiUrl}/api/forgot-password`, {email}, { withCredentials: true })
    //console.log(response.data)
    return response.data
}

export const verifyCode = async (email, code) => {
    const response = await axios.post(`${apiUrl}/api/verify-code`, { email, code }, { withCredentials: true })
    //console.log(response.data)
    return response.data
}

export const confirmPasswordChange = async (email, newPassword, confirmPassword) => {
    const response = await axios.post(`${apiUrl}/api/create-password`, { email, new_password: newPassword, confirm_password: confirmPassword }, { withCredentials: true })
    return response.data
}