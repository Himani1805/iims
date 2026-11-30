import {
  Badge,
  Box,
  Flex,
  SimpleGrid,
  Skeleton,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useMemo, useState } from "react";
import { academic } from "../../assets/js/Academic";
import { admin } from "../../assets/js/Admin";
import DashboardInsights from "../../Components/DashboardInsights";
import { useAuth } from "../../context/AuthContext";
import { getRecordsSummary } from "../../services/recordsApi";
import Apps from "../admin/Apps";

export default function UserDashboard() {
  const { user, hasPermission } = useAuth();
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
            title: error?.response?.data?.message || "Could not load workspace counts",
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
      <Box mb={4}>
        <Flex align="center" gap={2} mb={1} flexWrap="wrap">
          <Text fontSize={{ base: "18px", md: "22px" }} fontWeight="700" color="#1B3A4B">
            User Workspace
          </Text>
          <Badge colorScheme="teal">role: {user?.role || "user"}</Badge>
        </Flex>
        <Text fontSize="sm" color="gray.600">
          Access depends on your role permissions.
          {loading ? "" : ` ${total} total records in the system.`}
        </Text>
      </Box>

      {!loading && (
        <DashboardInsights
          total={total}
          counts={counts}
          stats={stats}
          moduleTitles={moduleTitles}
        />
      )}

      {hasPermission("view_academic") && (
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
                <Apps
                  key={i}
                  data={ele}
                  count={counts?.[ele.endPoint] || 0}
                  basePath="/user/dashboard"
                />
              ))}
            </SimpleGrid>
          )}
        </Box>
      )}

      {hasPermission("view_admin_modules") && (
        <Box>
          <Text fontSize={{ base: "17px", md: "20px" }} fontWeight="600" color="#1B3A4B" mb={3}>
            Administration
          </Text>
          <SimpleGrid columns={{ base: 3, sm: 4, md: 6, lg: 8 }} spacing={{ base: 2, md: 3 }}>
            {admin.map((ele, i) => (
              <Apps
                key={i}
                data={ele}
                count={counts?.[ele.endPoint] || 0}
                basePath="/user/dashboard"
              />
            ))}
          </SimpleGrid>
        </Box>
      )}
    </Box>
  );
}
