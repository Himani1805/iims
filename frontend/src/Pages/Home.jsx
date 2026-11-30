import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isAuthenticated, isAdmin, user, homePath, hasPermission } = useAuth();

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

      {isAuthenticated && (
        <Box maxW="520px">
          <Text color="gray.600" mb={3} fontSize="sm">
            Role: <b>{user?.role}</b>
            {hasPermission("manage_roles")
              ? " — you can create roles and assign permissions."
              : " — access is controlled by your assigned permissions."}
          </Text>
          <Flex gap={3} direction={{ base: "column", sm: "row" }} justify="center">
            {hasPermission("access_admin_panel") && (
              <Button as={RouterLink} to="/admin/dashboard" bg="#1B3A4B" color="white">
                Open Admin Panel
              </Button>
            )}
            {hasPermission("access_user_workspace") && (
              <Button
                as={RouterLink}
                to="/user/dashboard"
                variant={isAdmin ? "outline" : "solid"}
                borderColor="#1B3A4B"
                bg={isAdmin ? "transparent" : "#1B3A4B"}
                color={isAdmin ? "#1B3A4B" : "white"}
              >
                Open User Workspace
              </Button>
            )}
            {!hasPermission("access_admin_panel") &&
              !hasPermission("access_user_workspace") && (
                <Button as={RouterLink} to={homePath} bg="#1B3A4B" color="white">
                  Continue
                </Button>
              )}
          </Flex>
        </Box>
      )}
    </Flex>
  );
}
