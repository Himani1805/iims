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
import React, { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [devLink, setDevLink] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setDevLink("");
    try {
      const { data } = await api.post("/auth/forgot-password", { email: email.trim() });
      toast({ title: data.message || "Check your email", status: "success", duration: 3500 });
      if (data.resetUrl) setDevLink(data.resetUrl);
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Request failed",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSubmitting(false);
    }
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
        boxShadow="sm"
      >
        <Heading size="md" color="#1B3A4B" mb={1}>
          Forgot password
        </Heading>
        <Text fontSize="sm" color="gray.600" mb={5}>
          We will email a reset link if the account exists.
        </Text>

        <FormControl mb={5} isRequired>
          <FormLabel>Email</FormLabel>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </FormControl>

        <Button
          type="submit"
          w="100%"
          bg="#1B3A4B"
          color="white"
          _hover={{ bg: "#14303e" }}
          isLoading={submitting}
        >
          Send reset link
        </Button>

        {devLink && (
          <Text mt={3} fontSize="xs" color="orange.600" wordBreak="break-all">
            Dev reset link (SMTP not configured):{" "}
            <Box as="a" href={devLink} color="#2A9D8F" target="_blank" rel="noreferrer">
              {devLink}
            </Box>
          </Text>
        )}

        <Text mt={4} fontSize="sm" textAlign="center">
          <Box as={RouterLink} to="/login" color="#2A9D8F" fontWeight="600">
            Back to login
          </Box>
        </Text>
      </Box>
    </Flex>
  );
}
