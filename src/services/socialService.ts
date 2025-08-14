import { Comment, Drop, DropThread, Like } from '../types';
import { DatabaseService } from './databaseService';
import { useAuthStore } from '../store/authStore';

export interface MentionUser {
  uid: string;
  handle: string;
  avatarUrl?: string;
}

export class SocialService {
  // Like operations
  static async toggleLike(
    entityType: 'song' | 'playlist' | 'artist',
    entityId: string
  ): Promise<{ isLiked: boolean; likeCount: number }> {
    const user = useAuthStore.getState().user;
    if (!user) throw new Error('User not authenticated');

    try {
      const isLiked = await DatabaseService.toggleLike(user.uid, entityType, entityId);
      const likeCount = await DatabaseService.getLikeCount(entityType, entityId);
      
      // Update usage stats for free users
      await DatabaseService.updateUsageStats(user.uid, 'like');
      
      return { isLiked, likeCount };
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  }

  static async getLikeCount(
    entityType: 'song' | 'playlist' | 'artist',
    entityId: string
  ): Promise<number> {
    try {
      return await DatabaseService.getLikeCount(entityType, entityId);
    } catch (error) {
      console.error('Error getting like count:', error);
      return 0;
    }
  }

  static async checkUserLike(
    entityType: 'song' | 'playlist' | 'artist',
    entityId: string
  ): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    try {
      // Check if user has liked this entity
      // This would require a query to the likes collection
      // For now, return false - implement actual check in production
      return false;
    } catch (error) {
      console.error('Error checking user like:', error);
      return false;
    }
  }

  // Comment operations
  static async addComment(
    trackId: string,
    text: string,
    timestampInTrack?: number
  ): Promise<string | null> {
    const user = useAuthStore.getState().user;
    if (!user) return null;

    try {
      // Extract mentions from comment text
      const mentions = this.extractMentions(text);
      
      const comment: Omit<Comment, 'id' | 'createdAt'> = {
        trackId,
        userId: user.uid,
        text,
        timestampInTrack,
        mentions: mentions.length > 0 ? mentions : undefined,
      };

      const commentId = await DatabaseService.createComment(comment);
      
      // Send notifications to mentioned users
      if (mentions.length > 0) {
        await this.notifyMentionedUsers(mentions, 'comment', trackId);
      }

      return commentId;
    } catch (error) {
      console.error('Error adding comment:', error);
      return null;
    }
  }

  static async getTrackComments(trackId: string): Promise<Comment[]> {
    try {
      return await DatabaseService.getTrackComments(trackId);
    } catch (error) {
      console.error('Error getting track comments:', error);
      return [];
    }
  }

  // Extract @mentions from text
  private static extractMentions(text: string): string[] {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
      mentions.push(match[1]);
    }

    return [...new Set(mentions)]; // Remove duplicates
  }

  // Search for users to mention
  static async searchUsersForMention(query: string): Promise<MentionUser[]> {
    if (query.length < 2) return [];

    try {
      // In a real implementation, this would search users by handle
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('Error searching users for mention:', error);
      return [];
    }
  }

  // Song Drops operations
  static async sendDrop(
    toUserId: string,
    trackId: string,
    emoji?: string
  ): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    try {
      // Check daily drop limit for free users
      if (user.accountType === 'free') {
        const today = new Date().toISOString().split('T')[0];
        // Check usage stats to enforce limit
        // This would require tracking daily drops in analytics collection
      }

      // Get or create drop thread
      let thread = await DatabaseService.getDropThread(user.uid, toUserId);
      if (!thread) {
        const threadId = await DatabaseService.createDropThread(user.uid, toUserId);
        thread = await DatabaseService.getDropThread(user.uid, toUserId);
        if (!thread) return false;
      }

      const drop: Omit<Drop, 'id' | 'createdAt'> = {
        threadId: thread.id,
        fromUserId: user.uid,
        trackId,
        emoji,
      };

      await DatabaseService.createDrop(drop);
      
      // Update usage stats
      await DatabaseService.updateUsageStats(user.uid, 'drop');
      
      return true;
    } catch (error) {
      console.error('Error sending drop:', error);
      return false;
    }
  }

  static async getDropThreads(userId: string): Promise<Array<DropThread & {
    otherUser: MentionUser;
    lastDrop?: Drop;
    unreadCount: number;
  }>> {
    try {
      // Get all threads for the user
      // This would require a complex query - implement in production
      return [];
    } catch (error) {
      console.error('Error getting drop threads:', error);
      return [];
    }
  }

  static async getThreadDrops(threadId: string): Promise<Drop[]> {
    try {
      return await DatabaseService.getThreadDrops(threadId);
    } catch (error) {
      console.error('Error getting thread drops:', error);
      return [];
    }
  }

  // Follow/Unfollow operations
  static async toggleFollow(targetUserId: string): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || user.uid === targetUserId) return false;

    try {
      // Check if already following
      const isFollowing = await this.isFollowing(targetUserId);
      
      if (isFollowing) {
        // Unfollow
        await this.removeFollow(user.uid, targetUserId);
        return false;
      } else {
        // Follow
        await this.addFollow(user.uid, targetUserId);
        return true;
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      return false;
    }
  }

  static async isFollowing(targetUserId: string): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    try {
      // Check follows collection
      // This would require implementing a follows collection
      return false;
    } catch (error) {
      console.error('Error checking follow status:', error);
      return false;
    }
  }

  private static async addFollow(fromUserId: string, toUserId: string): Promise<void> {
    // Implement follow relationship
    // This would add to a follows collection
  }

  private static async removeFollow(fromUserId: string, toUserId: string): Promise<void> {
    // Implement unfollow
    // This would remove from follows collection
  }

  static async getFollowers(userId: string): Promise<MentionUser[]> {
    try {
      // Get followers for user
      return [];
    } catch (error) {
      console.error('Error getting followers:', error);
      return [];
    }
  }

  static async getFollowing(userId: string): Promise<MentionUser[]> {
    try {
      // Get users that this user follows
      return [];
    } catch (error) {
      console.error('Error getting following:', error);
      return [];
    }
  }

  // Notification helpers
  private static async notifyMentionedUsers(
    mentions: string[],
    type: 'comment' | 'drop',
    entityId: string
  ): Promise<void> {
    try {
      // Send push notifications to mentioned users
      // This would integrate with a notification service
      for (const handle of mentions) {
        // Find user by handle and send notification
        console.log(`Notify @${handle} about ${type} on ${entityId}`);
      }
    } catch (error) {
      console.error('Error sending mention notifications:', error);
    }
  }

  // Activity feed
  static async getActivityFeed(userId: string, limit: number = 20): Promise<Array<{
    id: string;
    type: 'like' | 'comment' | 'drop' | 'follow' | 'playlist_create';
    userId: string;
    user: MentionUser;
    entityId: string;
    entityType?: string;
    text?: string;
    createdAt: Date;
  }>> {
    try {
      // Get activity feed for user
      // This would aggregate activities from followed users
      return [];
    } catch (error) {
      console.error('Error getting activity feed:', error);
      return [];
    }
  }

  // Social stats
  static async getUserSocialStats(userId: string): Promise<{
    followersCount: number;
    followingCount: number;
    likesGiven: number;
    likesReceived: number;
    commentsCount: number;
    dropsCount: number;
  }> {
    try {
      // Calculate social statistics for user
      return {
        followersCount: 0,
        followingCount: 0,
        likesGiven: 0,
        likesReceived: 0,
        commentsCount: 0,
        dropsCount: 0,
      };
    } catch (error) {
      console.error('Error getting social stats:', error);
      return {
        followersCount: 0,
        followingCount: 0,
        likesGiven: 0,
        likesReceived: 0,
        commentsCount: 0,
        dropsCount: 0,
      };
    }
  }

  // Content moderation
  static async reportContent(
    contentType: 'comment' | 'profile' | 'playlist',
    contentId: string,
    reason: string
  ): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    try {
      // Create content report
      const report = {
        reportedBy: user.uid,
        contentType,
        contentId,
        reason,
        status: 'pending',
        createdAt: new Date(),
      };

      // Store in moderation collection
      // await DatabaseService.createReport(report);
      
      return true;
    } catch (error) {
      console.error('Error reporting content:', error);
      return false;
    }
  }

  // Block/Unblock users
  static async toggleBlock(targetUserId: string): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || user.uid === targetUserId) return false;

    try {
      const isBlocked = await this.isBlocked(targetUserId);
      
      if (isBlocked) {
        await this.removeBlock(user.uid, targetUserId);
        return false;
      } else {
        await this.addBlock(user.uid, targetUserId);
        return true;
      }
    } catch (error) {
      console.error('Error toggling block:', error);
      return false;
    }
  }

  static async isBlocked(targetUserId: string): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    try {
      // Check blocks collection
      return false;
    } catch (error) {
      console.error('Error checking block status:', error);
      return false;
    }
  }

  private static async addBlock(fromUserId: string, toUserId: string): Promise<void> {
    // Implement block relationship
  }

  private static async removeBlock(fromUserId: string, toUserId: string): Promise<void> {
    // Implement unblock
  }

  // Privacy controls
  static async updatePrivacySettings(settings: {
    profileVisibility: 'public' | 'followers';
    allowDirectDrops: boolean;
    allowMentions: boolean;
  }): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user) return false;

    try {
      await DatabaseService.updateUser(user.uid, {
        visibility: settings.profileVisibility,
      });
      
      // Store additional privacy settings
      // This would go in a separate privacy settings collection
      
      return true;
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      return false;
    }
  }
}
