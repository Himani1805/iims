import { Box, Button, Flex, SimpleGrid, Text } from "@chakra-ui/react";
import React, { useMemo } from "react";
import { downloadCsv } from "../utils/csv";

const NAVY = "#1B3A4B";
const TEAL = "#2A9D8F";

function StatCard({ label, value, hint }) {
  return (
    <Box bg="#f7fafc" border="1px solid #e2e8f0" borderRadius="10px" p={4}>
      <Text fontSize="xs" color="gray.500" fontWeight="600" letterSpacing="0.04em" textTransform="uppercase">
        {label}
      </Text>
      <Text fontSize={{ base: "22px", md: "28px" }} fontWeight="700" color={NAVY} mt={1}>
        {value}
      </Text>
      {hint && (
        <Text fontSize="xs" color="gray.500" mt={1}>
          {hint}
        </Text>
      )}
    </Box>
  );
}

function BarChart({ title, items, valueKey = "count", labelKey = "label" }) {
  const max = Math.max(1, ...items.map((i) => Number(i[valueKey]) || 0));
  return (
    <Box bg="#f7fafc" border="1px solid #e2e8f0" borderRadius="10px" p={4} h="100%">
      <Text fontWeight="700" color={NAVY} mb={3} fontSize="sm">
        {title}
      </Text>
      {items.length === 0 ? (
        <Text fontSize="sm" color="gray.500">
          No data yet
        </Text>
      ) : (
        <Flex direction="column" gap={2}>
          {items.map((item) => {
            const value = Number(item[valueKey]) || 0;
            const pct = Math.round((value / max) * 100);
            return (
              <Box key={item[labelKey]}>
                <Flex justify="space-between" mb={1} gap={2}>
                  <Text fontSize="xs" color="gray.600" noOfLines={1}>
                    {item[labelKey]}
                  </Text>
                  <Text fontSize="xs" fontWeight="700" color={NAVY}>
                    {value}
                  </Text>
                </Flex>
                <Box bg="#edf2f7" h="8px" borderRadius="999px" overflow="hidden">
                  <Box bg={TEAL} h="100%" w={`${pct}%`} borderRadius="999px" transition="width 0.3s ease" />
                </Box>
              </Box>
            );
          })}
        </Flex>
      )}
    </Box>
  );
}

export default function DashboardInsights({ total = 0, counts = {}, stats, moduleTitles = {} }) {
  const byDay = stats?.byDay || [];
  const topModules = stats?.topModules || [];
  const last14 = stats?.last14DaysTotal ?? byDay.reduce((s, r) => s + (r.count || 0), 0);
  const activeModules = Object.keys(counts || {}).length;

  const dayItems = useMemo(
    () =>
      byDay.map((row) => ({
        label: row.date.slice(5),
        count: row.count,
      })),
    [byDay]
  );

  const moduleItems = useMemo(
    () =>
      topModules.map((row) => ({
        label: moduleTitles[row.moduleKey] || row.moduleKey,
        count: row.count,
      })),
    [topModules, moduleTitles]
  );

  function exportOverviewCsv() {
    const headers = ["metric", "value"];
    const rows = [
      { metric: "total_records", value: total },
      { metric: "active_modules", value: activeModules },
      { metric: "last_14_days_records", value: last14 },
      ...topModules.map((m) => ({
        metric: `module_${m.moduleKey}`,
        value: m.count,
      })),
      ...byDay.map((d) => ({
        metric: `day_${d.date}`,
        value: d.count,
      })),
    ];
    downloadCsv(`dashboard-overview-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  }

  return (
    <Box
      mb={6}
      bg="white"
      border="1px solid #cfe3f0"
      borderRadius="14px"
      boxShadow="sm"
      overflow="hidden"
    >
      <Flex
        justify="space-between"
        align="center"
        gap={2}
        flexWrap="wrap"
        px={{ base: 4, md: 5 }}
        py={3}
        borderBottom="1px solid #e2e8f0"
        bg="#f0f7fb"
      >
        <Box>
          <Text fontSize={{ base: "16px", md: "18px" }} fontWeight="700" color={NAVY}>
            Reporting overview
          </Text>
          <Text fontSize="xs" color="gray.500">
            Totals, 14-day activity, and top modules
          </Text>
        </Box>
        <Button size="sm" variant="outline" borderColor={NAVY} bg="white" onClick={exportOverviewCsv}>
          Export CSV
        </Button>
      </Flex>

      <Box px={{ base: 4, md: 5 }} py={4}>
        <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={3} mb={3}>
          <StatCard label="Total records" value={total} hint="Across modules you can view" />
          <StatCard label="Active modules" value={activeModules} hint="Modules with at least 1 record" />
          <StatCard label="Last 14 days" value={last14} hint="New records created" />
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
          <BarChart title="Records per day (14 days)" items={dayItems} />
          <BarChart title="Top modules" items={moduleItems} />
        </SimpleGrid>
      </Box>
    </Box>
  );
}
