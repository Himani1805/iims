import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isAuthenticated, isAdmin, user } = useAuth();

  return (
    <Flex
      minH={{ base: "55vh", md: "60vh" }}
      align="center"
      justify="center"
      px={4}
      direction="column"
      textAlign="center"
      gap={4}
    >
      <Heading color="#1B3A4B" fontSize={{ base: "26px", md: "36px" }}>
        HS Academic Portal
      </Heading>
      <Text color="gray.600" maxW="520px" fontSize={{ base: "14px", md: "16px" }}>
        Personal campus suite for academics and administration.
        {user ? ` Signed in as ${user.name} (${user.role}).` : " Please login to continue."}
      </Text>

      {!isAuthenticated && (
        <Flex gap={3} direction={{ base: "column", sm: "row" }} w={{ base: "100%", sm: "auto" }}>
          <Button as={RouterLink} to="/login" bg="#1B3A4B" color="white" w={{ base: "100%", sm: "auto" }}>
            Login
          </Button>
          <Button
            as={RouterLink}
            to="/signup"
            variant="outline"
            borderColor="#1B3A4B"
            w={{ base: "100%", sm: "auto" }}
          >
            Sign Up
          </Button>
        </Flex>
      )}

      {isAuthenticated && isAdmin && (
        <Button as={RouterLink} to="/admin/dashboard" bg="#1B3A4B" color="white">
          Open Admin Panel
        </Button>
      )}

      {isAuthenticated && !isAdmin && (
        <Box maxW="480px">
          <Text color="gray.600" mb={3} fontSize="sm">
            You have user access: view academic modules, add records, and manage only your own
            entries. Admin tools (Users / Master Data) stay admin-only.
          </Text>
          <Button as={RouterLink} to="/user/dashboard" bg="#1B3A4B" color="white">
            Open User Workspace
          </Button>
        </Box>
      )}
    </Flex>
  );
}
