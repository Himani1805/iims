import {
  ChevronDownIcon,
  HamburgerIcon,
  LockIcon,
  SettingsIcon,
} from "@chakra-ui/icons";
import {
  Box,
  Button,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuList,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function roleLabel(user) {
  if (user?.designation) return user.designation;
  if (user?.role === "admin") return "Admin";
  return user?.role || "User";
}

export default function Header() {
  const { user, isAuthenticated, hasPermission, homePath, logout } = useAuth();
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const showAdminSection =
    hasPermission("manage_users") ||
    hasPermission("manage_master_data") ||
    hasPermission("manage_roles") ||
    hasPermission("access_admin_panel");

  function handleLogout() {
    onClose();
    logout();
    navigate("/login");
  }

  function go(path) {
    onClose();
    navigate(path);
  }

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={1000}
      bg="white"
      borderBottom="2px solid #1B3A4B"
      mb={{ base: 3, md: 6 }}
    >
      <Flex
        width="100%"
        maxW="1400px"
        mx="auto"
        justifyContent="space-between"
        alignItems="center"
        minH={{ base: "60px", md: "70px" }}
        px={{ base: 2, md: 0 }}
        gap={2}
      >
        <Flex
          as={RouterLink}
          to={isAuthenticated ? homePath : "/"}
          backgroundColor="#1B3A4B"
          alignItems="center"
          gap={{ base: "8px", md: "12px" }}
          px={{ base: "10px", md: "14px" }}
          py="8px"
          minH={{ base: "60px", md: "70px" }}
          flexShrink={0}
          _hover={{ textDecoration: "none" }}
        >
          <Image
            src="/images/hs-logo.jpg"
            height={{ base: "36px", md: "48px" }}
            width={{ base: "36px", md: "48px" }}
            borderRadius="10px"
            objectFit="cover"
            alt="HS Academic Portal"
          />
          <Box color="white" lineHeight="1.15" display={{ base: "none", sm: "block" }}>
            <Text fontSize={{ base: "13px", md: "15px" }} fontWeight="700">
              HS Academic
            </Text>
            <Text fontSize="11px" opacity={0.85} display={{ base: "none", md: "block" }}>
              Personal Campus Suite
            </Text>
          </Box>
        </Flex>

        <Box
          as={RouterLink}
          to={isAuthenticated ? homePath : "/"}
          fontSize={{ base: "14px", sm: "18px", md: "26px" }}
          fontWeight="700"
          color="#1B3A4B"
          whiteSpace="nowrap"
          px={{ base: 1, md: 3 }}
          textAlign="center"
          flex="1"
          overflow="hidden"
          textOverflow="ellipsis"
          _hover={{ textDecoration: "none", color: "#14303e" }}
        >
          HS Academic Portal
        </Box>

        {/* Desktop: profile dropdown */}
        <Flex
          display={{ base: "none", md: "flex" }}
          alignItems="center"
          gap="10px"
          px="12px"
          borderLeft="3px double #2A9D8F"
          borderLeftRadius="20px"
          flexShrink={0}
          minH="70px"
        >
          {isAuthenticated ? (
            <Menu placement="bottom-end" isLazy>
              <MenuButton
                as={Button}
                variant="ghost"
                px={2}
                py={1}
                h="auto"
                minH="56px"
                borderRadius="10px"
                _hover={{ bg: "#f0f7fb" }}
                _active={{ bg: "#e7f2f8" }}
                rightIcon={<ChevronDownIcon />}
              >
                <Flex align="center" gap={3}>
                  <Image
                    src="/images/hs-logo.jpg"
                    width="36px"
                    height="36px"
                    borderRadius="full"
                    objectFit="cover"
                    alt="Profile"
                  />
                  <Box textAlign="left" maxW="170px">
                    <Text fontSize="15px" lineHeight="1.2" fontWeight="700" noOfLines={1} color="#1B3A4B">
                      {user?.name || "User"}
                    </Text>
                    <Text fontSize="12px" color="gray.500" noOfLines={1}>
                      {roleLabel(user)}
                    </Text>
                  </Box>
                </Flex>
              </MenuButton>

              <MenuList
                minW="260px"
                py={2}
                borderRadius="12px"
                border="1px solid #e2e8f0"
                boxShadow="lg"
                zIndex={1400}
              >
                <Box px={4} pt={2} pb={3}>
                  <Text fontWeight="700" color="#1A202C" noOfLines={1}>
                    {user?.name || "User"}
                  </Text>
                  <Text fontSize="13px" color="gray.500" noOfLines={1}>
                    {roleLabel(user)}
                  </Text>
                  <Text fontSize="13px" color="gray.500" noOfLines={1}>
                    {user?.email || ""}
                  </Text>
                </Box>

                <MenuDivider my={0} />

                <MenuItem
                  as={RouterLink}
                  to="/profile"
                  icon={<Box as="span" fontSize="14px">👤</Box>}
                  py={2.5}
                  px={4}
                  color="#2D3748"
                  _hover={{ bg: "#f7fafc" }}
                >
                  Profile
                </MenuItem>

                {showAdminSection && (
                  <>
                    <MenuDivider my={0} />
                    <MenuGroup
                      title="ADMINISTRATION"
                      color="#718096"
                      fontSize="11px"
                      fontWeight="700"
                      letterSpacing="0.04em"
                      ml={1}
                    >
                      {hasPermission("manage_users") && (
                        <MenuItem
                          as={RouterLink}
                          to="/admin/users"
                          icon={<Box as="span">👥</Box>}
                          py={2.5}
                          px={4}
                          color="#2D3748"
                        >
                          User Management
                        </MenuItem>
                      )}
                      {hasPermission("manage_roles") && (
                        <MenuItem
                          as={RouterLink}
                          to="/admin/roles"
                          icon={<LockIcon boxSize={3.5} />}
                          py={2.5}
                          px={4}
                          color="#2D3748"
                        >
                          Roles & Permissions
                        </MenuItem>
                      )}
                      {hasPermission("manage_master_data") && (
                        <MenuItem
                          as={RouterLink}
                          to="/admin/master-data"
                          icon={<Box as="span">🗂️</Box>}
                          py={2.5}
                          px={4}
                          color="#2D3748"
                        >
                          Master
                        </MenuItem>
                      )}
                      {hasPermission("access_admin_panel") && (
                        <MenuItem
                          as={RouterLink}
                          to="/admin/audit-logs"
                          icon={<Box as="span">📄</Box>}
                          py={2.5}
                          px={4}
                          color="#2D3748"
                        >
                          Audit Logs
                        </MenuItem>
                      )}
                      {hasPermission("access_admin_panel") && (
                        <MenuItem
                          as={RouterLink}
                          to="/admin/settings"
                          icon={<SettingsIcon boxSize={3.5} />}
                          py={2.5}
                          px={4}
                          color="#2D3748"
                        >
                          Settings
                        </MenuItem>
                      )}
                    </MenuGroup>
                  </>
                )}

                {(hasPermission("access_admin_panel") ||
                  hasPermission("access_user_workspace")) && (
                  <>
                    <MenuDivider my={0} />
                    {hasPermission("access_admin_panel") && (
                      <MenuItem as={RouterLink} to="/admin/dashboard" py={2.5} px={4}>
                        Admin Dashboard
                      </MenuItem>
                    )}
                    {hasPermission("access_user_workspace") && (
                      <MenuItem as={RouterLink} to="/user/dashboard" py={2.5} px={4}>
                        User Workspace
                      </MenuItem>
                    )}
                  </>
                )}

                <MenuDivider my={0} />
                <MenuItem
                  onClick={handleLogout}
                  py={2.5}
                  px={4}
                  color="#E53E3E"
                  fontWeight="600"
                  icon={<Box as="span">⏻</Box>}
                  _hover={{ bg: "#FFF5F5" }}
                >
                  Logout
                </MenuItem>
              </MenuList>
            </Menu>
          ) : (
            <Flex gap={2}>
              <Button as={RouterLink} to="/login" size="sm" variant="ghost">
                Login
              </Button>
              <Button
                as={RouterLink}
                to="/signup"
                size="sm"
                bg="#1B3A4B"
                color="white"
                _hover={{ bg: "#14303e" }}
              >
                Sign Up
              </Button>
            </Flex>
          )}
        </Flex>

        {/* Mobile hamburger */}
        <IconButton
          display={{ base: "inline-flex", md: "none" }}
          aria-label="Open menu"
          icon={<HamburgerIcon />}
          variant="outline"
          borderColor="#1B3A4B"
          onClick={onOpen}
          flexShrink={0}
        />
      </Flex>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px" color="#1B3A4B" pb={3}>
            {isAuthenticated ? (
              <Box pr={6}>
                <Text fontWeight="700">{user?.name || "Account"}</Text>
                <Text fontSize="13px" color="gray.500" fontWeight="400">
                  {roleLabel(user)}
                </Text>
                <Text fontSize="13px" color="gray.500" fontWeight="400">
                  {user?.email}
                </Text>
              </Box>
            ) : (
              "Menu"
            )}
          </DrawerHeader>
          <DrawerBody>
            <Flex direction="column" gap={1} pt={2}>
              {isAuthenticated ? (
                <>
                  <Button variant="ghost" justifyContent="flex-start" onClick={() => go("/profile")}>
                    Profile
                  </Button>

                  {showAdminSection && (
                    <>
                      <Divider my={2} />
                      <Text fontSize="11px" fontWeight="700" color="gray.500" letterSpacing="0.04em" px={2}>
                        ADMINISTRATION
                      </Text>
                      {hasPermission("manage_users") && (
                        <Button variant="ghost" justifyContent="flex-start" onClick={() => go("/admin/users")}>
                          User Management
                        </Button>
                      )}
                      {hasPermission("manage_roles") && (
                        <Button variant="ghost" justifyContent="flex-start" onClick={() => go("/admin/roles")}>
                          Roles & Permissions
                        </Button>
                      )}
                      {hasPermission("manage_master_data") && (
                        <Button
                          variant="ghost"
                          justifyContent="flex-start"
                          onClick={() => go("/admin/master-data")}
                        >
                          Master
                        </Button>
                      )}
                      {hasPermission("access_admin_panel") && (
                        <Button
                          variant="ghost"
                          justifyContent="flex-start"
                          onClick={() => go("/admin/audit-logs")}
                        >
                          Audit Logs
                        </Button>
                      )}
                      {hasPermission("access_admin_panel") && (
                        <Button
                          variant="ghost"
                          justifyContent="flex-start"
                          onClick={() => go("/admin/settings")}
                        >
                          Settings
                        </Button>
                      )}
                    </>
                  )}

                  <Divider my={2} />
                  {hasPermission("access_admin_panel") && (
                    <Button
                      variant="ghost"
                      justifyContent="flex-start"
                      onClick={() => go("/admin/dashboard")}
                    >
                      Admin Dashboard
                    </Button>
                  )}
                  {hasPermission("access_user_workspace") && (
                    <Button
                      variant="ghost"
                      justifyContent="flex-start"
                      onClick={() => go("/user/dashboard")}
                    >
                      User Workspace
                    </Button>
                  )}

                  <Divider my={2} />
                  <Button
                    variant="ghost"
                    justifyContent="flex-start"
                    color="#E53E3E"
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => go("/login")}>
                    Login
                  </Button>
                  <Button bg="#1B3A4B" color="white" _hover={{ bg: "#14303e" }} onClick={() => go("/signup")}>
                    Sign Up
                  </Button>
                </>
              )}
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
