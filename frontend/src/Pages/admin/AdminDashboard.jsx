import {
  Box,
  Button,
  Flex,
  SimpleGrid,
  Skeleton,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { academic } from "../../assets/js/Academic";
import { admin } from "../../assets/js/Admin";
import DashboardInsights from "../../Components/DashboardInsights";
import { useAuth } from "../../context/AuthContext";
import { getRecordsSummary } from "../../services/recordsApi";
import Apps from "./Apps";

export default function AdminDashboard() {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const moduleTitles = useMemo(() => {
    const map = {};
    [...academic, ...admin].forEach((m) => {
      map[m.endPoint] = m.title;
    });
    return map;
  }, []);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const data = await getRecordsSummary();
        if (alive) {
          setCounts(data.counts || {});
          setTotal(data.total || 0);
          setStats(data.stats || null);
        }
      } catch (error) {
        if (alive) {
          setCounts({});
          setTotal(0);
          setStats(null);
          toast({
            title: error?.response?.data?.message || "Could not load dashboard counts",
            status: "error",
            duration: 3500,
          });
        }
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, [toast]);

  return (
    <Box
      backgroundColor="#E9F6FF"
      px={{ base: 3, sm: 4, md: 6 }}
      py={{ base: 4, md: 5 }}
      minH="70vh"
    >
      <Flex
        justify="space-between"
        align={{ base: "stretch", sm: "center" }}
        mb={4}
        gap={3}
        direction={{ base: "column", sm: "row" }}
      >
        <Box>
          <Text fontSize={{ base: "18px", md: "22px" }} fontWeight="700" color="#1B3A4B">
            Admin Dashboard
          </Text>
          <Text fontSize="sm" color="gray.600">
            {loading ? "Loading counts..." : `${total} total saved records across modules`}
          </Text>
        </Box>
        <Flex gap={2} flexWrap="wrap">
          {hasPermission("manage_roles") && (
            <Button
              as={RouterLink}
              to="/admin/roles"
              size="sm"
              variant="outline"
              borderColor="#1B3A4B"
              flex={{ base: "1", sm: "unset" }}
            >
              Roles
            </Button>
          )}
          {hasPermission("manage_master_data") && (
            <Button
              as={RouterLink}
              to="/admin/master-data"
              size="sm"
              variant="outline"
              borderColor="#1B3A4B"
              flex={{ base: "1", sm: "unset" }}
            >
              Master Data
            </Button>
          )}
          {hasPermission("manage_users") && (
            <Button
              as={RouterLink}
              to="/admin/users"
              size="sm"
              bg="#1B3A4B"
              color="white"
              _hover={{ bg: "#14303e" }}
              flex={{ base: "1", sm: "unset" }}
            >
              Users
            </Button>
          )}
        </Flex>
      </Flex>

      {!loading && (
        <DashboardInsights
          total={total}
          counts={counts}
          stats={stats}
          moduleTitles={moduleTitles}
        />
      )}

      <Box mb={6}>
        <Text fontSize={{ base: "17px", md: "20px" }} fontWeight="600" color="#1B3A4B" mb={3}>
          Academics
        </Text>
        {loading ? (
          <SimpleGrid columns={{ base: 3, sm: 4, md: 6, lg: 8 }} spacing={{ base: 2, md: 3 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} h="110px" borderRadius="8px" />
            ))}
          </SimpleGrid>
        ) : (
          <SimpleGrid columns={{ base: 3, sm: 4, md: 6, lg: 8 }} spacing={{ base: 2, md: 3 }}>
            {academic.map((ele, i) => (
              <Apps key={i} data={ele} count={counts?.[ele.endPoint] || 0} />
            ))}
          </SimpleGrid>
        )}
      </Box>

      <Box>
        <Text fontSize={{ base: "17px", md: "20px" }} fontWeight="600" color="#1B3A4B" mb={3}>
          Administration
        </Text>
        {loading ? (
          <SimpleGrid columns={{ base: 3, sm: 4, md: 6, lg: 8 }} spacing={{ base: 2, md: 3 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} h="110px" borderRadius="8px" />
            ))}
          </SimpleGrid>
        ) : (
          <SimpleGrid columns={{ base: 3, sm: 4, md: 6, lg: 8 }} spacing={{ base: 2, md: 3 }}>
            {admin.map((ele, i) => (
              <Apps key={i} data={ele} count={counts?.[ele.endPoint] || 0} />
            ))}
          </SimpleGrid>
        )}
      </Box>
    </Box>
  );
}
