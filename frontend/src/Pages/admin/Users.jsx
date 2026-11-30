import {
  Badge,
  Box,
  Button,
  Flex,
  Input,
  Select,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useToast,
} from "@chakra-ui/react";
import React, { useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useMasterData } from "../../context/MasterDataContext";
import { listRoleOptions } from "../../services/rolesApi";
import {
  listUsers,
  updateUserDesignation,
  updateUserRole,
  updateUserStatus,
} from "../../services/usersApi";
import { downloadCsv } from "../../utils/csv";

export default function Users() {
  const toast = useToast();
  const { user: currentUser, hasPermission } = useAuth();
  const { optionsFor, ensureLoaded } = useMasterData();
  const designations = optionsFor("Designation");
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      await ensureLoaded();
      const [data, roleOptions] = await Promise.all([
        listUsers({ page, limit: 15, q: search, status }),
        listRoleOptions(),
      ]);
      setUsers(data.users || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
      setRoles(roleOptions);
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Failed to load users",
        status: "error",
        duration: 2500,
      });
    } finally {
      setLoading(false);
    }
  }, [ensureLoaded, page, search, status, toast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleRoleChange(id, role) {
    setSavingKey(`${id}-role`);
    try {
      const updated = await updateUserRole(id, role);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
      toast({ title: "Access role updated", status: "success", duration: 1600 });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Failed to update role",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSavingKey("");
    }
  }

  async function handleDesignationChange(id, designation) {
    setSavingKey(`${id}-designation`);
    try {
      const updated = await updateUserDesignation(id, designation);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
      toast({ title: "Designation updated", status: "success", duration: 1600 });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Failed to update designation",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSavingKey("");
    }
  }

  async function handleStatusToggle(id, nextActive) {
    setSavingKey(`${id}-status`);
    try {
      const updated = await updateUserStatus(id, nextActive);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
      toast({
        title: nextActive ? "User activated" : "User deactivated",
        status: "success",
        duration: 1600,
      });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Failed to update status",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSavingKey("");
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    setSearch(q.trim());
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color="#1B3A4B">
            Users, Designation & Access Role
          </Text>
          <Text fontSize="sm" color="gray.600">
            Designation = job title. Role = system access. Deactivate to block login.
          </Text>
        </Box>
        <Flex gap={2} w={{ base: "100%", sm: "auto" }} flexWrap="wrap">
          {hasPermission("manage_roles") && (
            <Button
              as={RouterLink}
              to="/admin/roles"
              size="sm"
              variant="outline"
              borderColor="#1B3A4B"
            >
              Manage Roles
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            borderColor="#1B3A4B"
            onClick={async () => {
              try {
                const data = await listUsers({ page: 1, limit: 100, q: search, status });
                const headers = [
                  "name",
                  "email",
                  "designation",
                  "role",
                  "isActive",
                  "emailVerified",
                  "createdAt",
                ];
                const rows = (data.users || []).map((u) => ({
                  name: u.name,
                  email: u.email,
                  designation: u.designation || "",
                  role: u.role,
                  isActive: u.isActive !== false,
                  emailVerified: Boolean(u.emailVerified),
                  createdAt: u.createdAt || "",
                }));
                downloadCsv("users-export.csv", headers, rows);
                toast({ title: "Users CSV downloaded", status: "success", duration: 1600 });
              } catch (error) {
                toast({
                  title: error.response?.data?.message || "Export failed",
                  status: "error",
                });
              }
            }}
          >
            Export CSV
          </Button>
          <Button
            as={RouterLink}
            to="/admin/dashboard"
            size="sm"
            variant="outline"
            borderColor="#1B3A4B"
          >
            Dashboard
          </Button>
        </Flex>
      </Flex>

      <Flex
        as="form"
        onSubmit={handleSearch}
        gap={2}
        mb={4}
        flexWrap="wrap"
        bg="white"
        border="1px solid #e2e8f0"
        borderRadius="12px"
        p={3}
      >
        <Input
          placeholder="Search name, email, role..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxW={{ base: "100%", md: "280px" }}
        />
        <Select
          maxW="160px"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        <Button type="submit" bg="#1B3A4B" color="white" _hover={{ bg: "#14303e" }}>
          Search
        </Button>
        <Text fontSize="sm" color="gray.500" alignSelf="center">
          {total} users
        </Text>
      </Flex>

      <Box bg="white" border="1px solid #e2e8f0" borderRadius="10px" overflowX="auto">
        {loading ? (
          <Flex justify="center" py={10}>
            <Spinner color="#1B3A4B" />
          </Flex>
        ) : users.length === 0 ? (
          <Text px={4} py={6} color="gray.500">
            No users found.
          </Text>
        ) : (
          <Table size="sm" minW="980px">
            <Thead bg="#f7fafc">
              <Tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Designation</Th>
                <Th>Access role</Th>
                <Th>Status</Th>
                <Th>Joined</Th>
              </Tr>
            </Thead>
            <Tbody>
              {users.map((u) => {
                const isSelf = String(u.id) === String(currentUser?.id);
                const active = u.isActive !== false;
                return (
                  <Tr key={u.id} opacity={active ? 1 : 0.65}>
                    <Td fontWeight="600">
                      {u.name}{" "}
                      {isSelf && (
                        <Badge ml={1} colorScheme="teal">
                          You
                        </Badge>
                      )}
                      {u.emailVerified && (
                        <Badge ml={1} colorScheme="green">
                          Verified
                        </Badge>
                      )}
                    </Td>
                    <Td>{u.email}</Td>
                    <Td minW="200px">
                      <Select
                        size="sm"
                        placeholder="Select designation"
                        value={u.designation || ""}
                        isDisabled={savingKey === `${u.id}-designation`}
                        onChange={(e) => handleDesignationChange(u.id, e.target.value)}
                      >
                        {designations.map((item) => (
                          <option key={item.id} value={item.name}>
                            {item.name}
                          </option>
                        ))}
                        {u.designation &&
                          !designations.find((d) => d.name === u.designation) && (
                            <option value={u.designation}>{u.designation}</option>
                          )}
                      </Select>
                    </Td>
                    <Td minW="160px">
                      <Select
                        size="sm"
                        value={u.role}
                        isDisabled={savingKey === `${u.id}-role` || isSelf}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      >
                        {roles.map((role) => (
                          <option key={role.name} value={role.name}>
                            {role.label} ({role.name})
                          </option>
                        ))}
                        {!roles.find((r) => r.name === u.role) && (
                          <option value={u.role}>{u.role}</option>
                        )}
                      </Select>
                    </Td>
                    <Td>
                      <Button
                        size="xs"
                        variant="outline"
                        colorScheme={active ? "red" : "teal"}
                        isDisabled={isSelf || savingKey === `${u.id}-status`}
                        onClick={() => handleStatusToggle(u.id, !active)}
                      >
                        {active ? "Deactivate" : "Activate"}
                      </Button>
                    </Td>
                    <Td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        )}
      </Box>

      {pages > 1 && (
        <Flex gap={2} mt={4} align="center">
          <Button size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} isDisabled={page <= 1}>
            Prev
          </Button>
          <Text fontSize="sm">
            Page {page} / {pages}
          </Text>
          <Button
            size="sm"
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            isDisabled={page >= pages}
          >
            Next
          </Button>
        </Flex>
      )}
    </Box>
  );
}
