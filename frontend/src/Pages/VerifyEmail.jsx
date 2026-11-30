import { Box, Button, Flex, Heading, Spinner, Text, useToast } from "@chakra-ui/react";
import React, { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import api from "../services/api";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = useMemo(() => params.get("token") || "", [params]);
  const toast = useToast();
  const [status, setStatus] = useState(token ? "loading" : "missing");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    let alive = true;
    async function run() {
      try {
        const { data } = await api.post("/auth/verify-email", { token });
        if (!alive) return;
        setStatus("ok");
        setMessage(data.message || "Email verified");
        toast({ title: "Email verified", status: "success" });
      } catch (error) {
        if (!alive) return;
        setStatus("error");
        setMessage(error.response?.data?.message || "Verification failed");
      }
    }
    run();
    return () => {
      alive = false;
    };
  }, [token, toast]);

  return (
    <Flex minH="70vh" align="center" justify="center" px={4}>
      <Box
        w="100%"
        maxW="420px"
        bg="white"
        border="1px solid #dbe7f0"
        borderRadius="12px"
        p={6}
        textAlign="center"
      >
        <Heading size="md" color="#1B3A4B" mb={3}>
          Email verification
        </Heading>
        {status === "loading" && <Spinner color="#1B3A4B" />}
        {status !== "loading" && (
          <Text color={status === "ok" ? "green.600" : "gray.600"} mb={4}>
            {message || (status === "missing" ? "Missing verification token." : "")}
          </Text>
        )}
        <Button as={RouterLink} to="/login" bg="#1B3A4B" color="white" _hover={{ bg: "#14303e" }}>
          Go to login
        </Button>
      </Box>
    </Flex>
  );
}
