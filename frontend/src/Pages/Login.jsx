import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  SimpleGrid,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { homePathFor, useAuth } from "../context/AuthContext";

const DEMO_LOGINS = [
  { role: "Admin", email: "himani@hsacademic.com", password: "admin123", color: "#1B3A4B" },
  { role: "Registrar", email: "registrar@hsacademic.com", password: "demo1234", color: "#2A9D8F" },
  { role: "HOD", email: "hod@hsacademic.com", password: "demo1234", color: "#2B6CB0" },
  { role: "Faculty", email: "faculty@hsacademic.com", password: "demo1234", color: "#6B46C1" },
  { role: "Staff", email: "staff@hsacademic.com", password: "demo1234", color: "#C05621" },
  { role: "Student", email: "student@hsacademic.com", password: "demo1234", color: "#2F855A" },
  { role: "User", email: "user@hsacademic.com", password: "demo1234", color: "#4A5568" },
];

export default function Login() {
  const { login, logout, isAuthenticated, user, homePath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  async function doLogin(email, password) {
    setSubmitting(true);
    try {
      if (isAuthenticated) {
        await logout();
      }
      const nextUser = await login(email, password);
      toast({
        title: `Logged in as ${nextUser.role}`,
        status: "success",
        duration: 1800,
      });
      const redirect = location.state?.from || homePathFor(nextUser);
      navigate(redirect, { replace: true });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Login failed",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await doLogin(form.email.trim(), form.password);
  }

  return (
    <Flex minH="70vh" align="center" justify="center" px={4} py={6}>
      <Box w="100%" maxW="520px">
        {isAuthenticated && (
          <Box
            mb={4}
            bg="#E9F6FF"
            border="1px solid #cfe3f0"
            borderRadius="12px"
            p={4}
          >
            <Text fontSize="sm" color="gray.700" mb={2}>
              Already signed in as <b>{user?.name}</b> ({user?.role}).
            </Text>
            <Flex gap={2} flexWrap="wrap">
              <Button size="sm" bg="#1B3A4B" color="white" _hover={{ bg: "#14303e" }} onClick={() => navigate(homePath)}>
                Continue to dashboard
              </Button>
              <Button
                size="sm"
                variant="outline"
                borderColor="#E53E3E"
                color="#E53E3E"
                onClick={async () => {
                  await logout();
                  toast({ title: "Logged out — pick a role below", status: "info", duration: 2000 });
                }}
              >
                Logout & switch role
              </Button>
            </Flex>
          </Box>
        )}

        <Box
          as="form"
          onSubmit={handleSubmit}
          bg="white"
          border="1px solid #dbe7f0"
          borderRadius="12px"
          p={6}
          boxShadow="sm"
          mb={4}
        >
          <Heading size="md" color="#1B3A4B" mb={1}>
            Sign In
          </Heading>
          <Text fontSize="sm" color="gray.600" mb={5}>
            Login with email/password. Access depends on your assigned role.
          </Text>

          <FormControl mb={4} isRequired>
            <FormLabel>Email</FormLabel>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@email.com"
            />
          </FormControl>

          <FormControl mb={2} isRequired>
            <FormLabel>Password</FormLabel>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </FormControl>

          <Text mb={4} fontSize="sm" textAlign="right">
            <Box as={RouterLink} to="/forgot-password" color="#2A9D8F" fontWeight="600">
              Forgot password?
            </Box>
          </Text>

          <Button
            type="submit"
            w="100%"
            bg="#1B3A4B"
            color="white"
            _hover={{ bg: "#14303e" }}
            isLoading={submitting}
          >
            Login
          </Button>

          <Text mt={4} fontSize="sm" textAlign="center">
            New here?{" "}
            <Box as={RouterLink} to="/signup" color="#2A9D8F" fontWeight="600">
              Create account
            </Box>
          </Text>
        </Box>

        <Box bg="white" border="1px solid #dbe7f0" borderRadius="12px" p={5} boxShadow="sm">
          <Text fontWeight="700" color="#1B3A4B" mb={1}>
            Role-wise demo login
          </Text>
          <Text fontSize="sm" color="gray.600" mb={4}>
            Click a role to login as that account (seed these users on the server once).
          </Text>
          <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={2}>
            {DEMO_LOGINS.map((item) => (
              <Button
                key={item.role}
                size="sm"
                variant="outline"
                borderColor={item.color}
                color={item.color}
                isDisabled={submitting}
                onClick={() => {
                  setForm({ email: item.email, password: item.password });
                  doLogin(item.email, item.password);
                }}
              >
                {item.role}
              </Button>
            ))}
          </SimpleGrid>
          <Text fontSize="xs" color="gray.500" mt={3}>
            Demo password (non-admin): demo1234 · Admin: admin123
          </Text>
        </Box>
      </Box>
    </Flex>
  );
}
