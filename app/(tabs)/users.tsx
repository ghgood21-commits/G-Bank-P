import { getAllUsers, me } from "@/api/Auth";
import { useTheme } from "@/context/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Users() {
  const { colors } = useTheme();

  const {
    data: usersData,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
  });

  const { data: currentUserData } = useQuery({
    queryKey: ["me"],
    queryFn: me,
  });

  const users = usersData?.data || [];
  const currentUserId = currentUserData?.data?._id;

  const renderUser = ({ item }: { item: any }) => {
    const isCurrentUser = item._id === currentUserId;

    return (
      <View 
        style={[
          styles.userCard, 
          { backgroundColor: colors.card },
          isCurrentUser && { borderWidth: 3, borderColor: colors.gold, backgroundColor: colors.lightGold }
        ]}
      >
        <View
          style={[
            styles.avatarFrame,
            { borderColor: colors.border },
            isCurrentUser && { borderColor: colors.gold, backgroundColor: colors.gold },
          ]}
        >
          {item.imagePath ? (
            <Image
              source={{
                uri: `https://bank-app-be-eapi-btf5b.ondigitalocean.app/${item.imagePath}`,
              }}
              style={styles.userImage}
            />
          ) : (
            <View style={[styles.userImagePlaceholder, { backgroundColor: colors.lightGold }]}>
              <Text style={[styles.userInitial, { color: colors.darkGold }]}>
                {item.username?.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.userInfo}>
          <View style={styles.usernameRow}>
            <Text style={[styles.username, { color: colors.text }]}>{item.username}</Text>
            {isCurrentUser && (
              <View style={[styles.youBadge, { backgroundColor: colors.gold }]}>
                <Text style={styles.youBadgeText}>You</Text>
              </View>
            )}
          </View>
          <Text style={[styles.joinDate, { color: colors.textSecondary }]}>
            🗓️ Joined {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>

        <Text style={styles.coinDecor}>🪙</Text>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <View style={[styles.loadingCoin, { backgroundColor: colors.lightGold, borderColor: colors.gold }]}>
          <ActivityIndicator size="large" color={colors.darkGold} />
        </View>
        <Text style={[styles.loadingText, { color: colors.gold }]}>Loading users...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Failed to load users</Text>
      </View>
    );
  }

  if (users.length === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.primary }]}>
        <Text style={styles.emptyIcon}>👥</Text>
        <Text style={[styles.emptyTitle, { color: colors.gold }]}>No Users Found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      {/* Header Stats */}
      <View style={[styles.headerCard, { backgroundColor: colors.card }]}>
        <View style={styles.headerStat}>
          <Text style={[styles.headerStatNumber, { color: colors.gold }]}>{users.length}</Text>
          <Text style={[styles.headerStatLabel, { color: colors.textSecondary }]}>Total Users</Text>
        </View>
        <View style={[styles.headerDivider, { backgroundColor: colors.border }]} />
        <View style={styles.headerStat}>
          <Text style={styles.headerStatIcon}>🏦</Text>
          <Text style={[styles.headerStatLabel, { color: colors.textSecondary }]}>G-Bank Community</Text>
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            colors={[colors.gold]}
            tintColor={colors.gold}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerCard: {
    margin: 15,
    marginBottom: 0,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  headerStat: {
    alignItems: "center",
  },
  headerStatNumber: {
    fontSize: 32,
    fontWeight: "bold",
  },
  headerStatIcon: {
    fontSize: 32,
  },
  headerStatLabel: {
    fontSize: 12,
    marginTop: 5,
  },
  headerDivider: {
    width: 1,
    height: 40,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingCoin: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: "600",
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  listContent: {
    padding: 15,
  },
  userCard: {
    padding: 15,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  avatarFrame: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  userImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  userImagePlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
  },
  userInitial: {
    fontSize: 24,
    fontWeight: "bold",
  },
  userInfo: {
    marginLeft: 15,
    flex: 1,
  },
  usernameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  username: {
    fontSize: 18,
    fontWeight: "bold",
  },
  youBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  youBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#1a365d",
  },
  joinDate: {
    fontSize: 12,
    marginTop: 5,
  },
  coinDecor: {
    fontSize: 24,
    opacity: 0.5,
  },
  separator: {
    height: 12,
  },
});
