import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  SimpleGrid,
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
import React, { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { getModuleConfig } from "../../assets/js/modules.js";
import { useAuth } from "../../context/AuthContext";
import { useMasterData } from "../../context/MasterDataContext";
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from "../../services/recordsApi";
import { downloadCsv, recordsToCsvRows } from "../../utils/csv";

const NAVY = "#1B3A4B";
const TEAL = "#2A9D8F";
const STATUSES = ["Present", "Absent", "Late", "Excused"];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function statusColor(status) {
  const s = String(status || "").toLowerCase();
  if (s === "present") return "green";
  if (s === "absent") return "red";
  if (s === "late") return "orange";
  if (s === "excused") return "purple";
  return "gray";
}

export default function AttendanceBoard({ moduleKey, backTo = "/admin/dashboard" }) {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const { optionsFor, ensureLoaded } = useMasterData();
  const config = useMemo(() => getModuleConfig(moduleKey), [moduleKey]);
  const canCreate = hasPermission("create_records");

  const [date, setDate] = useState(todayIso());
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    Student: "",
    Status: "Present",
    Notes: "",
    School: "",
    Department: "",
    Programme: "",
    Section: "",
  });

  async function refresh() {
    setLoading(true);
    try {
      await ensureLoaded();
      const data = await listRecords(moduleKey, { page: 1, limit: 100, q: date });
      const filtered = (data.records || []).filter((r) => String(r.Date || "").slice(0, 10) === date);
      setRecords(filtered);
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Failed to load attendance",
        status: "error",
      });
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleKey, date]);

  const summary = useMemo(() => {
    const counts = { Present: 0, Absent: 0, Late: 0, Excused: 0, Other: 0 };
    records.forEach((r) => {
      const s = STATUSES.find((x) => x.toLowerCase() === String(r.Status || "").toLowerCase());
      if (s) counts[s] += 1;
      else counts.Other += 1;
    });
    const total = records.length || 1;
    const presentPct = Math.round((counts.Present / total) * 100);
    return { ...counts, presentPct, total: records.length };
  }, [records]);

  async function markAttendance(e) {
    e.preventDefault();
    if (!form.Student.trim()) {
      toast({ title: "Student name is required", status: "warning" });
      return;
    }
    setSaving(true);
    try {
      await createRecord(moduleKey, {
        ...form,
        Date: date,
        Institution: form.Institution || optionsFor("Institution")[0]?.name || "",
        AcademicYear: form.AcademicYear || optionsFor("AcademicYear")[0]?.name || "",
      });
      toast({ title: "Attendance saved", status: "success", duration: 1600 });
      setForm((f) => ({ ...f, Student: "", Notes: "", Status: "Present" }));
      await refresh();
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Save failed",
        status: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function quickStatus(record, status) {
    if (!record.canEdit) {
      toast({ title: "No edit permission", status: "warning" });
      return;
    }
    try {
      const payload = { ...record };
      delete payload.id;
      delete payload.moduleKey;
      delete payload.createdAt;
      delete payload.updatedAt;
      delete payload.createdBy;
      delete payload.canEdit;
      delete payload.canDelete;
      payload.Status = status;
      await updateRecord(moduleKey, record.id, payload);
      await refresh();
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Update failed",
        status: "error",
      });
    }
  }

  async function removeRow(record) {
    if (!record.canDelete) return;
    try {
      await deleteRecord(moduleKey, record.id);
      await refresh();
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Delete failed",
        status: "error",
      });
    }
  }

  function exportCsv() {
    const { headers, rows } = recordsToCsvRows(records);
    downloadCsv(`attendance-${moduleKey}-${date}.csv`, headers, rows);
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={4} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color={NAVY}>
            {config.title}
          </Text>
          <Text fontSize="sm" color="gray.600">
            Mark and review daily student attendance
          </Text>
        </Box>
        <Flex gap={2} flexWrap="wrap">
          <Button size="sm" variant="outline" borderColor={NAVY} onClick={exportCsv} isDisabled={!records.length}>
            Export CSV
          </Button>
          <Button as={RouterLink} to={backTo} size="sm" variant="outline" borderColor={NAVY}>
            Back
          </Button>
        </Flex>
      </Flex>

      <Flex
        bg="white"
        border="1px solid #e2e8f0"
        borderRadius="12px"
        p={4}
        mb={4}
        gap={3}
        align="center"
        flexWrap="wrap"
      >
        <FormControl maxW="220px">
          <FormLabel fontSize="sm" mb={1}>
            Attendance date
          </FormLabel>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </FormControl>
        <SimpleGrid columns={{ base: 2, sm: 4 }} spacing={2} flex="1" minW={{ base: "100%", md: "280px" }}>
          <Box bg="#E9F6FF" borderRadius="10px" p={3}>
            <Text fontSize="xs" color="gray.500">
              Present %
            </Text>
            <Text fontWeight="700" color={NAVY} fontSize="xl">
              {summary.presentPct}%
            </Text>
          </Box>
          <Box bg="#f0fff4" borderRadius="10px" p={3}>
            <Text fontSize="xs" color="gray.500">
              Present
            </Text>
            <Text fontWeight="700" color="green.600" fontSize="xl">
              {summary.Present}
            </Text>
          </Box>
          <Box bg="#fff5f5" borderRadius="10px" p={3}>
            <Text fontSize="xs" color="gray.500">
              Absent
            </Text>
            <Text fontWeight="700" color="red.500" fontSize="xl">
              {summary.Absent}
            </Text>
          </Box>
          <Box bg="#fffaf0" borderRadius="10px" p={3}>
            <Text fontSize="xs" color="gray.500">
              Late
            </Text>
            <Text fontWeight="700" color="orange.500" fontSize="xl">
              {summary.Late}
            </Text>
          </Box>
        </SimpleGrid>
      </Flex>

      {canCreate && (
        <Box
          as="form"
          onSubmit={markAttendance}
          bg="white"
          border="1px solid #e2e8f0"
          borderRadius="12px"
          p={4}
          mb={4}
        >
          <Text fontWeight="700" color={NAVY} mb={3}>
            Mark attendance
          </Text>
          <SimpleGrid columns={{ base: 1, md: 4 }} spacing={3} mb={3}>
            <FormControl isRequired>
              <FormLabel fontSize="sm">Student</FormLabel>
              <Input
                value={form.Student}
                onChange={(e) => setForm({ ...form, Student: e.target.value })}
                placeholder="Student name"
              />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Status</FormLabel>
              <Select value={form.Status} onChange={(e) => setForm({ ...form, Status: e.target.value })}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Programme</FormLabel>
              <Select
                placeholder="Optional"
                value={form.Programme}
                onChange={(e) => setForm({ ...form, Programme: e.target.value })}
              >
                {optionsFor("Programme").map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Notes</FormLabel>
              <Input
                value={form.Notes}
                onChange={(e) => setForm({ ...form, Notes: e.target.value })}
                placeholder="Optional"
              />
            </FormControl>
          </SimpleGrid>
          <Button type="submit" bg={TEAL} color="white" _hover={{ bg: "#238b7e" }} isLoading={saving}>
            Save for {date}
          </Button>
        </Box>
      )}

      <Box bg="white" border="1px solid #e2e8f0" borderRadius="12px" overflowX="auto">
        {loading ? (
          <Flex justify="center" py={10}>
            <Spinner color={NAVY} />
          </Flex>
        ) : records.length === 0 ? (
          <Text p={6} color="gray.500">
            No attendance marked for this date yet.
          </Text>
        ) : (
          <Table size="sm">
            <Thead bg="#f7fafc">
              <Tr>
                <Th>Student</Th>
                <Th>Status</Th>
                <Th>Programme</Th>
                <Th>Notes</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {records.map((r) => (
                <Tr key={r.id}>
                  <Td fontWeight="600">{r.Student || "-"}</Td>
                  <Td>
                    <Badge colorScheme={statusColor(r.Status)}>{r.Status || "-"}</Badge>
                  </Td>
                  <Td>{r.Programme || "-"}</Td>
                  <Td maxW="220px">{r.Notes || "-"}</Td>
                  <Td>
                    <Flex gap={1} flexWrap="wrap">
                      {STATUSES.map((s) => (
                        <Button
                          key={s}
                          size="xs"
                          variant={String(r.Status) === s ? "solid" : "outline"}
                          colorScheme={statusColor(s)}
                          onClick={() => quickStatus(r, s)}
                          isDisabled={!r.canEdit}
                        >
                          {s[0]}
                        </Button>
                      ))}
                      {r.canDelete && (
                        <Button size="xs" variant="ghost" colorScheme="red" onClick={() => removeRow(r)}>
                          Del
                        </Button>
                      )}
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
