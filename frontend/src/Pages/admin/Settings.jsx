import {
  Box,
  Button,
  Flex,
  FormControl,
  FormHelperText,
  FormLabel,
  Input,
  Switch,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { getSettings, updateSettings } from "../../services/settingsApi";

const NAVY = "#1B3A4B";

export default function Settings() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [instituteName, setInstituteName] = useState("HS Academic Portal");
  const [allowPublicSignup, setAllowPublicSignup] = useState(true);
  const [supportEmail, setSupportEmail] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const settings = await getSettings();
        if (!alive) return;
        setInstituteName(settings.instituteName || "HS Academic Portal");
        setAllowPublicSignup(Boolean(settings.allowPublicSignup));
        setSupportEmail(settings.supportEmail || "");
      } catch (error) {
        toast({
          title: error?.response?.data?.message || "Failed to load settings",
          status: "error",
        });
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, [toast]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const settings = await updateSettings({
        instituteName: instituteName.trim(),
        allowPublicSignup,
        supportEmail: supportEmail.trim(),
      });
      setInstituteName(settings.instituteName);
      setAllowPublicSignup(settings.allowPublicSignup);
      setSupportEmail(settings.supportEmail || "");
      toast({ title: "Settings saved", status: "success", duration: 2500 });
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Failed to save settings",
        status: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color={NAVY}>
            Settings
          </Text>
          <Text fontSize="sm" color="gray.600">
            Portal preferences and access controls
          </Text>
        </Box>
        <Button as={RouterLink} to="/admin/dashboard" variant="outline" borderColor={NAVY}>
          Back to Dashboard
        </Button>
      </Flex>

      <Box
        as="form"
        onSubmit={handleSave}
        bg="white"
        border="1px solid #e2e8f0"
        borderRadius="12px"
        p={{ base: 4, md: 6 }}
        maxW="560px"
        opacity={loading ? 0.6 : 1}
      >
        <FormControl mb={4}>
          <FormLabel>Institute / portal name</FormLabel>
          <Input
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            required
            minLength={2}
          />
        </FormControl>

        <FormControl mb={4}>
          <FormLabel>Support email</FormLabel>
          <Input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            placeholder="optional"
          />
        </FormControl>

        <FormControl display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box pr={4}>
            <FormLabel mb={0}>Allow public signup</FormLabel>
            <FormHelperText mt={1}>
              When off, new users cannot self-register (first admin account is always allowed).
            </FormHelperText>
          </Box>
          <Switch
            colorScheme="teal"
            isChecked={allowPublicSignup}
            onChange={(e) => setAllowPublicSignup(e.target.checked)}
          />
        </FormControl>

        <Button
          mt={5}
          type="submit"
          bg={NAVY}
          color="white"
          _hover={{ bg: "#14303e" }}
          isLoading={saving}
          isDisabled={loading}
        >
          Save settings
        </Button>
      </Box>
    </Box>
  );
}
