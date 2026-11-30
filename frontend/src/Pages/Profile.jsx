import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const NAVY = "#1B3A4B";

export default function Profile() {
  const { user, homePath, updateProfile, changePassword, setSessionUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || "");
  const [savingName, setSavingName] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleSaveName(e) {
    e.preventDefault();
    setSavingName(true);
    try {
      await updateProfile({ name: name.trim() });
      toast({ title: "Profile updated", status: "success", duration: 2500 });
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Could not update profile",
        status: "error",
        duration: 3500,
      });
    } finally {
      setSavingName(false);
    }
  }

  async function handlePassword(e) {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      toast({ title: "Password changed", status: "success", duration: 2500 });
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Could not change password",
        status: "error",
        duration: 3500,
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color={NAVY}>
            Profile
          </Text>
          <Text fontSize="sm" color="gray.600">
            Account details and security
          </Text>
        </Box>
        <Button as={RouterLink} to={homePath} variant="outline" borderColor={NAVY}>
          Back
        </Button>
      </Flex>

      <Box
        bg="white"
        border="1px solid #e2e8f0"
        borderRadius="12px"
        p={{ base: 4, md: 6 }}
        maxW="560px"
        mb={5}
      >
        <Text fontSize="xl" fontWeight="700" color={NAVY} mb={1}>
          {user?.name || "-"}
        </Text>
        <Flex gap={2} mb={4} flexWrap="wrap">
          {user?.designation && <Badge colorScheme="teal">{user.designation}</Badge>}
          <Badge colorScheme="purple">{user?.role || "user"}</Badge>
          <Badge colorScheme={user?.emailVerified ? "green" : "orange"}>
            {user?.emailVerified ? "Email verified" : "Email not verified"}
          </Badge>
        </Flex>
        <Text fontSize="sm" color="gray.600" mb={1}>
          Email: {user?.email || "-"}
        </Text>
        <Text fontSize="sm" color="gray.600" mb={3}>
          Designation is managed by admin (User Management).
        </Text>
        {!user?.emailVerified && (
          <Button
            size="sm"
            variant="outline"
            borderColor="#2A9D8F"
            color="#2A9D8F"
            isLoading={resending}
            onClick={async () => {
              setResending(true);
              try {
                const { data } = await api.post("/auth/resend-verification");
                toast({ title: data.message || "Verification sent", status: "success" });
                if (data.verifyUrl) {
                  toast({
                    title: "Dev verify link",
                    description: data.verifyUrl,
                    status: "info",
                    duration: 9000,
                  });
                }
                const me = await api.get("/auth/me");
                setSessionUser(me.data.user);
              } catch (error) {
                toast({
                  title: error?.response?.data?.message || "Could not resend",
                  status: "error",
                });
              } finally {
                setResending(false);
              }
            }}
          >
            Resend verification email
          </Button>
        )}
      </Box>

      <Box
        as="form"
        onSubmit={handleSaveName}
        bg="white"
        border="1px solid #e2e8f0"
        borderRadius="12px"
        p={{ base: 4, md: 6 }}
        maxW="560px"
        mb={5}
      >
        <Text fontWeight="700" color={NAVY} mb={3}>
          Edit name
        </Text>
        <FormControl mb={4}>
          <FormLabel fontSize="sm">Display name</FormLabel>
          <Input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        </FormControl>
        <Button type="submit" bg={NAVY} color="white" _hover={{ bg: "#14303e" }} isLoading={savingName}>
          Save name
        </Button>
      </Box>

      <Box
        as="form"
        onSubmit={handlePassword}
        bg="white"
        border="1px solid #e2e8f0"
        borderRadius="12px"
        p={{ base: 4, md: 6 }}
        maxW="560px"
      >
        <Text fontWeight="700" color={NAVY} mb={3}>
          Change password
        </Text>
        <FormControl mb={3}>
          <FormLabel fontSize="sm">Current password</FormLabel>
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </FormControl>
        <FormControl mb={4}>
          <FormLabel fontSize="sm">New password</FormLabel>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
            placeholder="Min 8 chars, letter + number"
          />
        </FormControl>
        <Button
          type="submit"
          bg="#2A9D8F"
          color="white"
          _hover={{ bg: "#238b7e" }}
          isLoading={savingPassword}
        >
          Update password
        </Button>
      </Box>
    </Box>
  );
}
