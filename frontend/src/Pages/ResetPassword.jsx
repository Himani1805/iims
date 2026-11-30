import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useMemo, useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = useMemo(() => params.get("token") || "", [params]);
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: "Passwords do not match", status: "warning" });
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/reset-password", { token, password });
      toast({ title: data.message || "Password updated", status: "success" });
      navigate("/login", { replace: true });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Reset failed",
        status: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <Flex minH="70vh" align="center" justify="center" px={4}>
        <Text>Missing reset token. Request a new link from Forgot password.</Text>
      </Flex>
    );
  }

  return (
    <Flex minH="70vh" align="center" justify="center" px={4}>
      <Box
        as="form"
        onSubmit={handleSubmit}
        w="100%"
        maxW="420px"
        bg="white"
        border="1px solid #dbe7f0"
        borderRadius="12px"
        p={6}
      >
        <Heading size="md" color="#1B3A4B" mb={4}>
          Set new password
        </Heading>
        <FormControl mb={3} isRequired>
          <FormLabel>New password</FormLabel>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
          />
        </FormControl>
        <FormControl mb={5} isRequired>
          <FormLabel>Confirm password</FormLabel>
          <Input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            minLength={8}
          />
        </FormControl>
        <Button
          type="submit"
          w="100%"
          bg="#1B3A4B"
          color="white"
          _hover={{ bg: "#14303e" }}
          isLoading={submitting}
        >
          Update password
        </Button>
        <Text mt={4} fontSize="sm" textAlign="center">
          <Box as={RouterLink} to="/login" color="#2A9D8F" fontWeight="600">
            Back to login
          </Box>
        </Text>
      </Box>
    </Flex>
  );
}
