import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useOTP = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  const sendOTP = async (mobile: string) => {
    if (!/^\+[1-9]\d{7,14}$/.test(mobile)) {
      toast({
        title: "Invalid phone number",
        description: "Enter the number in international format, such as +14155552671.",
        variant: "destructive",
      });
      return { success: false };
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-otp-sms", {
        body: { mobile },
      });
      if (error) throw error;
      if (!data?.success) throw new Error("Descope could not send the code.");

      toast({
        title: "OTP Sent",
        description: data.maskedPhone
          ? `Verification code sent to ${data.maskedPhone}`
          : "Check your phone for the verification code.",
      });
      return { success: true, maskedPhone: data.maskedPhone as string | undefined };
    } catch (error: unknown) {
      console.error("Error sending OTP:", error);
      toast({
        title: "Error",
        description: getErrorMessage(error, "Failed to send OTP. Please try again."),
        variant: "destructive",
      });
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async (
    mobile: string,
    code: string,
    purpose: "signup" | "update" = "signup",
  ) => {
    if (!/^\d{4,8}$/.test(code)) {
      toast({
        title: "Invalid code",
        description: "Enter the verification code from your SMS.",
        variant: "destructive",
      });
      return { success: false };
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-otp", {
        body: { mobile, code, purpose },
      });
      if (error) throw error;

      if (data?.verified === true) {
        toast({
          title: "Success",
          description: "Mobile number verified successfully!",
        });
        return { success: true, proof: data.proof as string | undefined };
      }

      toast({
        title: "Invalid OTP",
        description: "Please check your code and try again.",
        variant: "destructive",
      });
      return { success: false };
    } catch (error: unknown) {
      console.error("Error verifying OTP:", error);
      toast({
        title: "Error",
        description: getErrorMessage(error, "Failed to verify OTP. Please try again."),
        variant: "destructive",
      });
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  return { sendOTP, verifyOTP, isLoading };
};