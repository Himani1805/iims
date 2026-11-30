import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  SimpleGrid,
  Spinner,
  Text,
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
} from "../../services/recordsApi";
import { downloadCsv, recordsToCsvRows } from "../../utils/csv";

const NAVY = "#1B3A4B";
const TEAL = "#2A9D8F";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DEFAULT_SLOTS = ["09:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00", "14:00-15:00", "15:00-16:00"];

function normalizeDay(value) {
  const raw = String(value || "").trim().toLowerCase();
  const found = DAYS.find((d) => d.toLowerCase() === raw || d.toLowerCase().startsWith(raw.slice(0, 3)));
  return found || value || "";
}

export default function TimetableGrid({ moduleKey, backTo = "/admin/dashboard" }) {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const { ensureLoaded } = useMasterData();
  const config = useMemo(() => getModuleConfig(moduleKey), [moduleKey]);
  const canCreate = hasPermission("create_records");

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    Faculty: "",
    Course: "",
    Day: "Monday",
    Slot: DEFAULT_SLOTS[0],
    Room: "",
    Notes: "",
  });

  async function refresh() {
    setLoading(true);
    try {
      await ensureLoaded();
      const data = await listRecords(moduleKey, { page: 1, limit: 200 });
      setRecords(data.records || []);
    } catch (error) {
      toast({
        title: error?.response?.data?.message || "Failed to load timetable",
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
  }, [moduleKey]);

  const slots = useMemo(() => {
    const set = new Set(DEFAULT_SLOTS);
    records.forEach((r) => {
      if (r.Slot) set.add(String(r.Slot));
    });
    return [...set];
  }, [records]);

  const grid = useMemo(() => {
    const map = {};
    records.forEach((r) => {
      const day = normalizeDay(r.Day);
      const slot = String(r.Slot || "");
      if (!day || !slot) return;
      const key = `${day}||${slot}`;
      if (!map[key]) map[key] = [];
      map[key].push(r);
    });
    return map;
  }, [records]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.Faculty.trim() || !form.Course.trim()) {
      toast({ title: "Faculty and Course are required", status: "warning" });
      return;
    }
    setSaving(true);
    try {
      await createRecord(moduleKey, form);
      toast({ title: "Slot saved", status: "success", duration: 1600 });
      setForm((f) => ({ ...f, Faculty: "", Course: "", Room: "", Notes: "" }));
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

  async function removeEntry(record) {
    if (!record.canDelete) {
      toast({ title: "No delete permission", status: "warning" });
      return;
    }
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
    downloadCsv(`timetable-${moduleKey}.csv`, headers, rows);
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={4} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color={NAVY}>
            {config.title}
          </Text>
          <Text fontSize="sm" color="gray.600">
            Weekly grid — day × slot (faculty, course, room)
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

      {canCreate && (
        <Box
          as="form"
          onSubmit={handleAdd}
          bg="white"
          border="1px solid #e2e8f0"
          borderRadius="12px"
          p={4}
          mb={4}
        >
          <Text fontWeight="700" color={NAVY} mb={3}>
            Add timetable slot
          </Text>
          <SimpleGrid columns={{ base: 1, md: 3, lg: 6 }} spacing={3} mb={3}>
            <FormControl isRequired>
              <FormLabel fontSize="sm">Faculty</FormLabel>
              <Input
                value={form.Faculty}
                onChange={(e) => setForm({ ...form, Faculty: e.target.value })}
              />
            </FormControl>
            <FormControl isRequired>
              <FormLabel fontSize="sm">Course</FormLabel>
              <Input
                value={form.Course}
                onChange={(e) => setForm({ ...form, Course: e.target.value })}
              />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Day</FormLabel>
              <Select value={form.Day} onChange={(e) => setForm({ ...form, Day: e.target.value })}>
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Slot</FormLabel>
              <Select value={form.Slot} onChange={(e) => setForm({ ...form, Slot: e.target.value })}>
                {slots.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Room</FormLabel>
              <Input value={form.Room} onChange={(e) => setForm({ ...form, Room: e.target.value })} />
            </FormControl>
            <FormControl>
              <FormLabel fontSize="sm">Notes</FormLabel>
              <Input value={form.Notes} onChange={(e) => setForm({ ...form, Notes: e.target.value })} />
            </FormControl>
          </SimpleGrid>
          <Button type="submit" bg={TEAL} color="white" _hover={{ bg: "#238b7e" }} isLoading={saving}>
            Add to grid
          </Button>
        </Box>
      )}

      <Box bg="white" border="1px solid #e2e8f0" borderRadius="12px" overflowX="auto" p={2}>
        {loading ? (
          <Flex justify="center" py={10}>
            <Spinner color={NAVY} />
          </Flex>
        ) : (
          <Box as="table" w="100%" minW="860px" borderCollapse="separate" borderSpacing="6px">
            <thead>
              <tr>
                <th>
                  <Text fontSize="xs" color="gray.500" textAlign="left" px={2}>
                    Slot / Day
                  </Text>
                </th>
                {DAYS.map((day) => (
                  <th key={day}>
                    <Text fontSize="sm" fontWeight="700" color={NAVY} textAlign="center">
                      {day.slice(0, 3)}
                    </Text>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <tr key={slot}>
                  <td>
                    <Text fontSize="xs" fontWeight="700" color="gray.600" whiteSpace="nowrap" px={2}>
                      {slot}
                    </Text>
                  </td>
                  {DAYS.map((day) => {
                    const entries = grid[`${day}||${slot}`] || [];
                    return (
                      <td key={`${day}-${slot}`} style={{ verticalAlign: "top", minWidth: 120 }}>
                        <Box
                          minH="72px"
                          bg={entries.length ? "#E9F6FF" : "#f7fafc"}
                          border="1px solid"
                          borderColor={entries.length ? "#cfe3f0" : "#edf2f7"}
                          borderRadius="10px"
                          p={2}
                        >
                          {entries.length === 0 ? (
                            <Text fontSize="10px" color="gray.400">
                              —
                            </Text>
                          ) : (
                            entries.map((entry) => (
                              <Box key={entry.id} mb={entries.length > 1 ? 2 : 0}>
                                <Text fontSize="12px" fontWeight="700" color={NAVY} noOfLines={1}>
                                  {entry.Course || "Course"}
                                </Text>
                                <Text fontSize="11px" color="gray.600" noOfLines={1}>
                                  {entry.Faculty || "-"}
                                </Text>
                                <Text fontSize="10px" color="gray.500" noOfLines={1}>
                                  {entry.Room ? `Room ${entry.Room}` : "No room"}
                                </Text>
                                {entry.canDelete && (
                                  <Button
                                    size="xs"
                                    variant="link"
                                    colorScheme="red"
                                    mt={1}
                                    onClick={() => removeEntry(entry)}
                                  >
                                    Remove
                                  </Button>
                                )}
                              </Box>
                            ))
                          )}
                        </Box>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </Box>
        )}
      </Box>
    </Box>
  );
}
