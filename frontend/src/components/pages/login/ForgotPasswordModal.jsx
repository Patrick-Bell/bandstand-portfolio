import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { AlertCircle, ArrowLeft, GalleryVerticalEnd } from "lucide-react"
import { forgotPassword, verifyCode, confirmPasswordChange } from "../../routes/PasswordRoutes"
import { toast } from "sonner"

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [stage, setStage] = useState("email") // "email" | "otp" | "reset"
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    if (!email) {
      setErrors({ email: "Email is required" })
      return
    }

    setLoading(true)
    try {
        const response = await forgotPassword(email)
        toast.success("Reset code sent to your email", {
            description: "Please check your inbox for the verification code."
        })
        setStage('otp')
    } catch (e) {
      setErrors({ email: "Failed to send reset code" })
      toast.error('Failed to send reset code', {
        description: e.response.data.error
      })
    } finally {
      setLoading(false)
    }
  }

  const handleOtpSubmit = async (e) => {
    setErrors({})

    if (!otp || otp.length < 6) {
      setErrors({ otp: "Please enter a valid code" })
      return
    }

    setLoading(true)
    try {
        const response = await verifyCode(email, otp)
        toast.success("Code verified", {
            description: "You can now reset your password."
        })
        setStage('reset')
    } catch (e) {
      setErrors({ otp: "Invalid code. Please try again" })
      toast.error('Failed to verify code', {
        description: e.response.data.error
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordReset = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      // Replace with your actual API call
      const response = await confirmPasswordChange(email, newPassword, confirmPassword)
      onClose()
      setStage("email")
      setOtp("")
      setNewPassword("")
      setConfirmPassword("")
      toast.success("Password reset successful", {
        description: "You can now log in with your new password."
    })
    } catch (e) {
      setErrors({ password: "Failed to reset password" })
      toast.error('Failed to reset password', {
        description: e.response.data.error
      })
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    if (stage === "otp") {
      setStage("email")
      setOtp("")
    } else if (stage === "reset") {
      setStage("otp")
      setNewPassword("")
      setConfirmPassword("")
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="bg-yellow-500 text-black font-bold flex w-10 h-10 items-center justify-center rounded-md">
            B
          </div>
          <span className="text-2xl font-bold">Log in</span>
        </div>

        {/* Email Stage */}
        {stage === "email" && (
          <>
            <h2 className="text-xl font-semibold mb-2">Reset Password</h2>
            <p className="text-sm text-gray-600 mb-6">
              Enter your email address and we'll send you a code to reset your password.
            </p>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-gray-700">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${errors.email ? "border-red-500" : ""} mt-1`}
                  disabled={loading}
                  required
                />
                {errors?.email && (
                  <div className="flex items-center mt-2">
                    <AlertCircle className="h-4 w-4 mr-1 text-red-500" />
                    <p className="text-red-500 text-xs">{errors?.email}</p>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Sending..." : "Send Code"}
              </Button>
            </form>
          </>
        )}

        {/* OTP Stage */}
        {stage === "otp" && (
          <>
            <h2 className="text-xl font-semibold mb-2">Enter Code</h2>
            <p className="text-sm text-gray-600 mb-6">
              We've sent a code to <span className="font-medium">{email}</span>
            </p>

            <form onSubmit={handleOtpSubmit} className="space-y-6">
              <div>
                <Label htmlFor="otp" className="text-gray-700 block mb-3">
                  Verification Code
                </Label>
                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={setOtp}
                  disabled={loading}
                >
                  <InputOTPGroup className="flex justify-center gap-2">
                    <InputOTPSlot index={0} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={1} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={2} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={3} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={4} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={5} className="w-12 h-12 text-lg" />
                  </InputOTPGroup>
                </InputOTP>
                {errors?.otp && (
                  <div className="flex items-center mt-2">
                    <AlertCircle className="h-4 w-4 mr-1 text-red-500" />
                    <p className="text-red-500 text-xs">{errors?.otp}</p>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Verifying..." : "Verify Code"}
              </Button>
            </form>

            
          </>
        )}

        {/* Reset Password Stage */}
        {stage === "reset" && (
          <>
            <h2 className="text-xl font-semibold mb-2">Create New Password</h2>
            <p className="text-sm text-gray-600 mb-6">
              Enter a new password for your account.
            </p>

            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <Label htmlFor="new-password" className="text-gray-700">
                  New Password
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`${errors.password ? "border-red-500" : ""} mt-1`}
                  disabled={loading}
                  required
                />
              </div>

              <div>
                <Label htmlFor="confirm-password" className="text-gray-700">
                  Confirm Password
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${errors.password ? "border-red-500" : ""} mt-1`}
                  disabled={loading}
                  required
                />
              </div>

              {errors?.password && (
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1 text-red-500" />
                  <p className="text-red-500 text-xs">{errors?.password}</p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </Button>
            </form>

           
          </>
        )}
      </div>
    </div>
  )
}

export default ForgotPasswordModal