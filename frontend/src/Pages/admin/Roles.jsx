import {
  Badge,
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Flex,
  FormControl,
  FormLabel,
  Input,
  SimpleGrid,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Textarea,
  Th,
  Thead,
  Tr,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  createRole,
  deleteRole,
  listPermissions,
  listRoles,
  updateRole,
} from "../../services/rolesApi";

const emptyForm = {
  name: "",
  label: "",
  description: "",
  permissions: [],
};

export default function Roles() {
  const toast = useToast();
  const [roles, setRoles] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const grouped = useMemo(() => {
    return catalog.reduce((acc, item) => {
      const group = item.group || "Other";
      if (!acc[group]) acc[group] = [];
      acc[group].push(item);
      return acc;
    }, {});
  }, [catalog]);

  async function refresh() {
    setLoading(true);
    try {
      const [roleRows, permissionRows] = await Promise.all([listRoles(), listPermissions()]);
      setRoles(roleRows);
      setCatalog(permissionRows);
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Failed to load roles",
        status: "error",
        duration: 2500,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
  }

  function startEdit(role) {
    setEditingId(role.id);
    setForm({
      name: role.name,
      label: role.label,
      description: role.description || "",
      permissions: role.permissions || [],
    });
  }

  async function handleSave() {
    if (!form.label.trim()) {
      toast({ title: "Label is required", status: "warning", duration: 1800 });
      return;
    }
    if (!editingId && !form.name.trim()) {
      toast({ title: "Role name is required", status: "warning", duration: 1800 });
      return;
    }
    if (!form.permissions.length) {
      toast({ title: "Select at least one permission", status: "warning", duration: 1800 });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateRole(editingId, {
          label: form.label.trim(),
          description: form.description.trim(),
          permissions: form.permissions,
        });
        toast({ title: "Role updated", status: "success", duration: 1600 });
      } else {
        await createRole({
          name: form.name.trim().toLowerCase(),
          label: form.label.trim(),
          description: form.description.trim(),
          permissions: form.permissions,
        });
        toast({ title: "Role created", status: "success", duration: 1600 });
      }
      resetForm();
      await refresh();
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Save failed",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(role) {
    if (role.isSystem) return;
    try {
      await deleteRole(role.id);
      if (editingId === role.id) resetForm();
      await refresh();
      toast({ title: "Role deleted", status: "info", duration: 1600 });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Delete failed",
        status: "error",
        duration: 2500,
      });
    }
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color="#1B3A4B">
            Roles & Permissions
          </Text>
          <Text fontSize="sm" color="gray.600">
            Create roles and assign permissions. Then assign roles to users.
          </Text>
        </Box>
        <Button
          as={RouterLink}
          to="/admin/dashboard"
          variant="outline"
          borderColor="#1B3A4B"
          w={{ base: "100%", sm: "auto" }}
        >
          Back to Dashboard
        </Button>
      </Flex>

      <Box
        bg="#E9F6FF"
        border="1px solid #cfe4f3"
        borderRadius="10px"
        p={{ base: 3, md: 5 }}
        mb={6}
      >
        <Text fontWeight="600" mb={4}>
          {editingId ? "Edit role" : "Create role"}
        </Text>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={4}>
          <FormControl isRequired isDisabled={Boolean(editingId)}>
            <FormLabel>Role key</FormLabel>
            <Input
              bg="white"
              placeholder="e.g. coordinator"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </FormControl>
          <FormControl isRequired>
            <FormLabel>Display label</FormLabel>
            <Input
              bg="white"
              placeholder="e.g. Coordinator"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </FormControl>
        </SimpleGrid>
        <FormControl mb={4}>
          <FormLabel>Description</FormLabel>
          <Textarea
            bg="white"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </FormControl>

        <Text fontWeight="600" mb={2}>
          Permissions
        </Text>
        <CheckboxGroup
          value={form.permissions}
          onChange={(vals) => setForm({ ...form, permissions: vals })}
        >
          <Stack spacing={4}>
            {Object.entries(grouped).map(([group, items]) => (
              <Box key={group} bg="white" borderRadius="8px" p={3} border="1px solid #e2e8f0">
                <Text fontWeight="600" mb={2} color="#1B3A4B">
                  {group}
                </Text>
                <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} spacing={2}>
                  {items.map((perm) => (
                    <Checkbox key={perm.key} value={perm.key}>
                      {perm.label}
                    </Checkbox>
                  ))}
                </SimpleGrid>
              </Box>
            ))}
          </Stack>
        </CheckboxGroup>

        <Flex gap={3} mt={5} direction={{ base: "column", sm: "row" }}>
          <Button
            bg="#1B3A4B"
            color="white"
            _hover={{ bg: "#14303e" }}
            onClick={handleSave}
            isLoading={saving}
            w={{ base: "100%", sm: "auto" }}
          >
            {editingId ? "Update role" : "Create role"}
          </Button>
          {editingId && (
            <Button variant="outline" onClick={resetForm} w={{ base: "100%", sm: "auto" }}>
              Cancel
            </Button>
          )}
        </Flex>
      </Box>

      <Box bg="white" border="1px solid #e2e8f0" borderRadius="10px" overflowX="auto">
        {loading ? (
          <Text px={4} py={6} color="gray.500">
            Loading roles...
          </Text>
        ) : (
          <Table size="sm" minW="720px">
            <Thead bg="#f7fafc">
              <Tr>
                <Th>Role</Th>
                <Th>Description</Th>
                <Th>Permissions</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {roles.map((role) => (
                <Tr key={role.id}>
                  <Td>
                    <Text fontWeight="600">{role.label}</Text>
                    <Text fontSize="xs" color="gray.500">
                      {role.name}
                      {role.isSystem ? " · system" : ""}
                    </Text>
                  </Td>
                  <Td maxW="220px">{role.description || "-"}</Td>
                  <Td>
                    <Flex gap={1} flexWrap="wrap" maxW="360px">
                      {(role.permissions || []).slice(0, 6).map((p) => (
                        <Badge key={p} colorScheme="teal">
                          {p}
                        </Badge>
                      ))}
                      {(role.permissions || []).length > 6 && (
                        <Badge>+{role.permissions.length - 6}</Badge>
                      )}
                    </Flex>
                  </Td>
                  <Td>
                    <Flex gap={2}>
                      <Button size="xs" onClick={() => startEdit(role)}>
                        Edit
                      </Button>
                      <Button
                        size="xs"
                        colorScheme="red"
                        variant="outline"
                        isDisabled={role.isSystem}
                        onClick={() => handleDelete(role)}
                      >
                        Delete
                      </Button>
                    </Flex>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Box>
    </Box>
  );
}
