import {
  Badge,
  Box,
  Button,
  Flex,
  Input,
  Spinner,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";
import React, { useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { fetchAuditLogs } from "../../services/auditApi";
import { downloadCsv } from "../../utils/csv";

const NAVY = "#1B3A4B";

function actionColor(action = "") {
  if (action.includes("delete")) return "red";
  if (action.includes("login") || action.includes("signup")) return "teal";
  if (action.includes("password") || action.includes("role")) return "orange";
  return "blue";
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAuditLogs({ page, limit: 25, q: search });
      setLogs(data.logs || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load audit logs");
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    setSearch(q.trim());
  }

  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color={NAVY}>
            Audit Logs
          </Text>
          <Text fontSize="sm" color="gray.600">
            Login, role, designation, settings, and record activity
          </Text>
        </Box>
        <Flex gap={2} flexWrap="wrap">
          <Button
            variant="outline"
            borderColor={NAVY}
            onClick={async () => {
              try {
                const data = await fetchAuditLogs({ page: 1, limit: 100, q: search });
                const headers = [
                  "createdAt",
                  "action",
                  "summary",
                  "actorName",
                  "actorEmail",
                  "targetType",
                ];
                const rows = (data.logs || []).map((row) => ({
                  createdAt: row.createdAt || "",
                  action: row.action || "",
                  summary: row.summary || "",
                  actorName: row.actorName || "",
                  actorEmail: row.actorEmail || "",
                  targetType: row.targetType || "",
                }));
                downloadCsv("audit-logs.csv", headers, rows);
              } catch {
                setError("Export failed");
              }
            }}
          >
            Export CSV
          </Button>
          <Button as={RouterLink} to="/admin/dashboard" variant="outline" borderColor={NAVY}>
            Back to Dashboard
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
          placeholder="Search action, user, summary..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxW={{ base: "100%", md: "340px" }}
        />
        <Button type="submit" bg={NAVY} color="white" _hover={{ bg: "#14303e" }}>
          Search
        </Button>
        <Text fontSize="sm" color="gray.500" alignSelf="center" ml={{ base: 0, md: 2 }}>
          {total} events
        </Text>
      </Flex>

      <Box bg="white" border="1px solid #e2e8f0" borderRadius="12px" overflowX="auto">
        {loading ? (
          <Flex justify="center" py={10}>
            <Spinner color={NAVY} />
          </Flex>
        ) : error ? (
          <Text color="red.500" p={6}>
            {error}
          </Text>
        ) : logs.length === 0 ? (
          <Text color="gray.600" p={6}>
            No audit events yet. Activity will appear after logins, role changes, and record edits.
          </Text>
        ) : (
          <Table size="sm">
            <Thead bg="#f7fafc">
              <Tr>
                <Th>When</Th>
                <Th>Action</Th>
                <Th>Summary</Th>
                <Th>Actor</Th>
              </Tr>
            </Thead>
            <Tbody>
              {logs.map((row) => (
                <Tr key={row.id}>
                  <Td whiteSpace="nowrap" color="gray.600">
                    {row.createdAt ? new Date(row.createdAt).toLocaleString() : "-"}
                  </Td>
                  <Td>
                    <Badge colorScheme={actionColor(row.action)}>{row.action}</Badge>
                  </Td>
                  <Td maxW="360px">{row.summary}</Td>
                  <Td>
                    <Text fontSize="sm">{row.actorName || "-"}</Text>
                    <Text fontSize="xs" color="gray.500">
                      {row.actorEmail}
                    </Text>
                  </Td>
                </Tr>
              ))}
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
