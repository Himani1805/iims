import { BellIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Flex,
  IconButton,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Text,
} from "@chakra-ui/react";
import React, { useCallback, useEffect, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { fetchAuditLogs } from "../../services/auditApi";
import { getRecordsSummary } from "../../services/recordsApi";

const NAVY = "#1B3A4B";
const SEEN_KEY = "hs_notif_seen";

function readSeen() {
  const raw = localStorage.getItem(SEEN_KEY);
  return raw ? Number(raw) : 0;
}

function writeSeen(ts = Date.now()) {
  localStorage.setItem(SEEN_KEY, String(ts));
}

export default function NotificationBell() {
  const { isAuthenticated, hasPermission, homePath } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [badge, setBadge] = useState(0);
  const [last14, setLast14] = useState(0);

  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setBadge(0);
      return;
    }

    const seen = readSeen();
    let nextItems = [];
    let unread = 0;

    try {
      const summary = await getRecordsSummary();
      const fourteen = summary?.stats?.last14DaysTotal || 0;
      setLast14(fourteen);

      if (hasPermission("view_audit_logs")) {
        const data = await fetchAuditLogs({ page: 1, limit: 8 });
        nextItems = (data.logs || []).map((row) => ({
          id: row.id,
          title: row.summary || row.action,
          meta: row.actorName || row.action,
          at: row.createdAt ? new Date(row.createdAt).getTime() : 0,
          href: "/admin/audit-logs",
        }));
      } else {
        nextItems = [
          {
            id: "records-14d",
            title: `${fourteen} new records in last 14 days`,
            meta: "Open dashboard for details",
            at: Date.now(),
            href: null,
          },
        ];
      }

      unread = nextItems.filter((item) => item.at > seen).length;
      if (!hasPermission("view_audit_logs") && fourteen > 0 && seen === 0) {
        unread = Math.min(fourteen, 99);
      } else if (!hasPermission("view_audit_logs") && fourteen > 0) {
        unread = fourteen > 0 && Date.now() - seen > 12 * 60 * 60 * 1000 ? Math.min(fourteen, 99) : 0;
      }
    } catch {
      nextItems = [];
      unread = 0;
    }

    setItems(nextItems);
    setBadge(unread);
  }, [isAuthenticated, hasPermission]);

  useEffect(() => {
    load();
  }, [load]);

  function markSeen() {
    writeSeen(Date.now());
    setBadge(0);
  }

  if (!isAuthenticated) return null;

  return (
    <Menu placement="bottom-end" isLazy onOpen={markSeen}>
      <MenuButton
        as={IconButton}
        aria-label="Notifications"
        variant="ghost"
        borderRadius="full"
        icon={
          <Box position="relative" display="inline-flex">
            <BellIcon boxSize={5} color={NAVY} />
            {badge > 0 && (
              <Box
                position="absolute"
                top="-6px"
                right="-8px"
                bg="#E53E3E"
                color="white"
                fontSize="10px"
                fontWeight="700"
                minW="16px"
                h="16px"
                px="4px"
                borderRadius="999px"
                display="flex"
                alignItems="center"
                justifyContent="center"
                lineHeight="1"
              >
                {badge > 99 ? "99+" : badge}
              </Box>
            )}
          </Box>
        }
        _hover={{ bg: "#f0f7fb" }}
        _active={{ bg: "#e7f2f8" }}
      />
      <MenuList minW="300px" maxW="340px" borderRadius="12px" boxShadow="lg" zIndex={1500} py={2}>
        <Flex px={4} py={2} justify="space-between" align="center">
          <Text fontWeight="700" color={NAVY} fontSize="sm">
            Notifications
          </Text>
          <Text fontSize="xs" color="gray.500">
            {last14} records · 14 days
          </Text>
        </Flex>
        <MenuDivider my={1} />
        {items.length === 0 ? (
          <Box px={4} py={3}>
            <Text fontSize="sm" color="gray.500">
              No recent activity
            </Text>
          </Box>
        ) : (
          items.map((item) => (
            <MenuItem
              key={item.id}
              py={3}
              px={4}
              onClick={() => {
                if (item.href) navigate(item.href);
              }}
              _hover={{ bg: "#f0f7fb" }}
            >
              <Box>
                <Text fontSize="sm" color="#2D3748" noOfLines={2}>
                  {item.title}
                </Text>
                <Text fontSize="xs" color="gray.500" mt={0.5} noOfLines={1}>
                  {item.meta}
                  {item.at
                    ? ` · ${new Date(item.at).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : ""}
                </Text>
              </Box>
            </MenuItem>
          ))
        )}
        <MenuDivider my={1} />
        <Box px={3} pb={2}>
          {hasPermission("view_audit_logs") ? (
            <Button
              as={RouterLink}
              to="/admin/audit-logs"
              size="sm"
              w="100%"
              variant="ghost"
              color={NAVY}
            >
              View audit logs
            </Button>
          ) : (
            <Button as={RouterLink} to={homePath || "/"} size="sm" w="100%" variant="ghost" color={NAVY}>
              Open dashboard
            </Button>
          )}
        </Box>
      </MenuList>
    </Menu>
  );
}
