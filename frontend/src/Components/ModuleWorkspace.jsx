import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  Spinner,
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
import { ACADEMIC_FIELD_KEYS, getModuleConfig } from "../assets/js/modules.js";
import { useAuth } from "../context/AuthContext";
import { useMasterData } from "../context/MasterDataContext";
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from "../services/recordsApi.js";
import { downloadCsv, recordsToCsvRows } from "../utils/csv";

function emptyForm(config) {
  const form = {};
  if (config.academicFields) {
    ACADEMIC_FIELD_KEYS.forEach((key) => {
      form[key] = "";
    });
  }
  config.fields.forEach((field) => {
    form[field.key] = "";
  });
  return form;
}

export default function ModuleWorkspace({ moduleKey, backTo = "/admin/dashboard" }) {
  const toast = useToast();
  const { hasPermission, user } = useAuth();
  const { optionsFor, ensureLoaded } = useMasterData();
  const canCreate = hasPermission("create_records");
  const isAdmin = user?.role === "admin";
  const config = useMemo(() => getModuleConfig(moduleKey), [moduleKey]);
  const [form, setForm] = useState(() => emptyForm(config));
  const [records, setRecords] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  async function refresh(nextPage = page, nextQuery = query) {
    setLoading(true);
    try {
      const data = await listRecords(moduleKey, {
        page: nextPage,
        limit,
        q: nextQuery,
      });
      setRecords(data.records);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Failed to load records",
        status: "error",
        duration: 2500,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  useEffect(() => {
    setForm(emptyForm(config));
    setEditingId(null);
    setSearch("");
    setQuery("");
    setPage(1);
    refresh(1, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleKey]);

  async function exportCsv() {
    try {
      const data = await listRecords(moduleKey, { page: 1, limit: 200, q: query });
      const { headers, rows } = recordsToCsvRows(data.records || []);
      downloadCsv(`${moduleKey}-records.csv`, headers, rows);
      toast({ title: "CSV downloaded", status: "success", duration: 1600 });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Export failed",
        status: "error",
      });
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleReset() {
    setForm(emptyForm(config));
    setEditingId(null);
  }

  async function handleSave() {
    const required = config.academicFields
      ? ["Institution", "School", "Department"]
      : config.fields.slice(0, 1).map((f) => f.key);

    const missing = required.find((key) => !String(form[key] || "").trim());
    if (missing) {
      toast({
        title: `Please fill ${missing}`,
        status: "warning",
        duration: 2200,
        isClosable: true,
      });
      return;
    }

    try {
      if (editingId) {
        await updateRecord(moduleKey, editingId, form);
        toast({ title: "Record updated", status: "success", duration: 1800 });
      } else {
        await createRecord(moduleKey, form);
        toast({ title: "Record saved", status: "success", duration: 1800 });
      }
      handleReset();
      await refresh(1, query);
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Save failed",
        status: "error",
        duration: 2500,
      });
    }
  }

  function handleEdit(record) {
    if (!record.canEdit) {
      toast({
        title: "You do not have permission to edit this record",
        status: "warning",
        duration: 2200,
      });
      return;
    }
    const next = emptyForm(config);
    Object.keys(next).forEach((key) => {
      next[key] = record[key] || "";
    });
    setForm(next);
    setEditingId(record.id);
  }

  async function handleDelete(id) {
    const target = records.find((r) => r.id === id);
    if (target && !target.canDelete) {
      toast({
        title: "You do not have permission to delete this record",
        status: "warning",
        duration: 2200,
      });
      return;
    }
    try {
      await deleteRecord(moduleKey, id);
      if (editingId === id) handleReset();
      await refresh(page, query);
      toast({ title: "Record deleted", status: "info", duration: 1600 });
    } catch (error) {
      toast({
        title: error.response?.data?.message || "Delete failed",
        status: "error",
        duration: 2500,
      });
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    const next = search.trim();
    setQuery(next);
    setPage(1);
    refresh(1, next);
  }

  const columns = [
    ...(config.academicFields
      ? ["Institution", "School", "Department", "Designation", "Programme"]
      : []),
    ...config.fields.map((f) => f.key),
  ].slice(0, 5);

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex
        justifyContent={"space-between"}
        alignItems={{ base: "stretch", sm: "center" }}
        mb={5}
        gap={3}
        direction={{ base: "column", sm: "row" }}
      >
        <Box>
          <Flex align="center" gap={2} flexWrap="wrap">
            <Text fontSize={{ base: "18px", md: "26px" }} fontWeight={"700"} color={"#1B3A4B"}>
              {config.title}
            </Text>
            <Badge colorScheme={isAdmin ? "purple" : "teal"}>
              {user?.role || "user"}
            </Badge>
          </Flex>
          <Text fontSize="sm" color="gray.600" mt={1}>
            {canCreate
              ? "You can add records. Edit/delete depends on your permissions."
              : "View-only access for this module."}
          </Text>
        </Box>
        <Flex gap={2} w={{ base: "100%", sm: "auto" }} flexWrap="wrap">
          <Button
            variant="outline"
            borderColor="#1B3A4B"
            onClick={exportCsv}
            flex={{ base: "1", sm: "unset" }}
          >
            Export CSV
          </Button>
          <Button
            as={RouterLink}
            to={backTo}
            variant={"outline"}
            borderColor={"#1B3A4B"}
            flex={{ base: "1", sm: "unset" }}
          >
            Back to Dashboard
          </Button>
        </Flex>
      </Flex>

      {canCreate || editingId ? (
      <Box
        bg={"#E9F6FF"}
        borderRadius={"10px"}
        p={{ base: 3, md: 5 }}
        mb={6}
        border={"1px solid #cfe4f3"}
      >
        <Text fontWeight={"600"} mb={4}>
          {editingId ? "Edit record" : "Add new record"}
        </Text>
        <Flex flexWrap={"wrap"} gap={4}>
          {config.academicFields &&
            ACADEMIC_FIELD_KEYS.map((key) => (
              <FormControl key={key} width={{ base: "100%", md: "280px" }}>
                <FormLabel mb={1}>{key.replace(/([A-Z])/g, " $1").trim()}</FormLabel>
                <Select
                  name={key}
                  value={form[key]}
                  onChange={handleChange}
                  bg={"white"}
                  placeholder={`Select ${key}`}
                >
                  {optionsFor(key).map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </Select>
              </FormControl>
            ))}

          {config.fields.map((field) => (
            <FormControl
              key={field.key}
              width={{
                base: "100%",
                md: field.type === "textarea" ? "100%" : "280px",
              }}
            >
              <FormLabel mb={1}>{field.label}</FormLabel>
              {field.type === "textarea" ? (
                <Textarea
                  name={field.key}
                  value={form[field.key]}
                  onChange={handleChange}
                  bg={"white"}
                  rows={3}
                />
              ) : (
                <Input
                  type={field.type === "date" ? "date" : "text"}
                  name={field.key}
                  value={form[field.key]}
                  onChange={handleChange}
                  bg={"white"}
                />
              )}
            </FormControl>
          ))}
        </Flex>

        <Flex gap={3} mt={5} direction={{ base: "column", sm: "row" }}>
          <Button
            bg={"#1B3A4B"}
            color={"white"}
            _hover={{ bg: "#14303e" }}
            onClick={handleSave}
            w={{ base: "100%", sm: "auto" }}
          >
            {editingId ? "Update" : "Save"}
          </Button>
          <Button variant={"outline"} onClick={handleReset} w={{ base: "100%", sm: "auto" }}>
            Reset
          </Button>
        </Flex>
      </Box>
      ) : null}

      <Box
        bg={"white"}
        borderRadius={"10px"}
        border={"1px solid #e2e8f0"}
        overflowX={"auto"}
      >
        <Flex
          as="form"
          onSubmit={handleSearch}
          justifyContent={"space-between"}
          alignItems={{ base: "stretch", md: "center" }}
          px={{ base: 3, md: 4 }}
          py={3}
          gap={3}
          direction={{ base: "column", md: "row" }}
        >
          <Text fontWeight={"600"}>
            Saved records ({total})
          </Text>
          <Flex gap={2} w={{ base: "100%", md: "auto" }} maxW={{ md: "420px" }} flex={{ md: "1" }}>
            <Input
              size="sm"
              bg="white"
              placeholder="Search faculty, student, title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button size="sm" type="submit" bg="#1B3A4B" color="white" _hover={{ bg: "#14303e" }}>
              Search
            </Button>
          </Flex>
        </Flex>

        {loading ? (
          <Flex justify="center" py={8}>
            <Spinner color="#1B3A4B" />
          </Flex>
        ) : records.length === 0 ? (
          <Text px={4} pb={4} color={"gray.500"}>
            No records found. {query ? "Try a different search." : "Fill the form and click Save."}
          </Text>
        ) : (
          <Table size={"sm"} minW="640px">
            <Thead bg={"#f7fafc"}>
              <Tr>
                {columns.map((col) => (
                  <Th key={col}>{col}</Th>
                ))}
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {records.map((record) => (
                <Tr key={record.id}>
                  {columns.map((col) => (
                    <Td key={col} maxW={"180px"} isTruncated>
                      {record[col] || "-"}
                    </Td>
                  ))}
                  <Td>
                    {record.canEdit || record.canDelete ? (
                      <Flex gap={2}>
                        {record.canEdit && (
                          <Button size={"xs"} onClick={() => handleEdit(record)}>
                            Edit
                          </Button>
                        )}
                        {record.canDelete && (
                          <Button
                            size={"xs"}
                            colorScheme={"red"}
                            variant={"outline"}
                            onClick={() => handleDelete(record.id)}
                          >
                            Delete
                          </Button>
                        )}
                      </Flex>
                    ) : (
                      <Text fontSize="xs" color="gray.500">
                        View only
                      </Text>
                    )}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}

        <Flex justify="space-between" align="center" px={4} py={3} gap={3} flexWrap="wrap">
          <Text fontSize="sm" color="gray.600">
            Page {page} of {pages}
          </Text>
          <Flex gap={2}>
            <Button
              size="sm"
              variant="outline"
              isDisabled={page <= 1 || loading}
              onClick={() => refresh(page - 1, query)}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              isDisabled={page >= pages || loading}
              onClick={() => refresh(page + 1, query)}
            >
              Next
            </Button>
          </Flex>
        </Flex>
      </Box>
    </Box>
  );
}
