const User = require("../models/user.model");
const Team = require("../models/team.model");
const Organization = require("../models/organization.model");
const TeamMember = require("../models/teamMember.model");
const notificationService = require("./notification.service");

class MentionService {
  extractMentionedUsers(text) {
    if (!text) return [];
    // Only match simple @username (no slashes)
    const mentionRegex = /(?<=^|\s)@([a-zA-Z0-9_-]+)(?=\s|$)/g;
    const matches = text.match(mentionRegex);
    if (!matches) return [];
    return [...new Set(matches.map(m => m.substring(1)))];
  }

  extractMentionedTeams(text) {
    if (!text) return [];
    // Match @org/team
    const mentionRegex = /(?<=^|\s)@([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_-]+)(?=\s|$)/g;
    const matches = text.match(mentionRegex);
    if (!matches) return [];
    return [...new Set(matches.map(m => m.substring(1)))];
  }

  /**
   * Notifies all mentioned users and teams found in the text
   */
  async detectMentionsAndNotify(text, senderId, entityContext) {
    const usernames = this.extractMentionedUsers(text);
    const teamMentions = this.extractMentionedTeams(text);
    
    let usersToNotify = new Set();

    if (usernames.length > 0) {
      const mentionedUsers = await User.find({ username: { $in: usernames } });
      mentionedUsers.forEach(u => usersToNotify.add(u._id.toString()));
    }

    if (teamMentions.length > 0) {
      for (const tm of teamMentions) {
        const [orgSlug, teamSlug] = tm.split("/");
        const org = await Organization.findOne({ slug: orgSlug.toLowerCase() });
        if (org) {
          const team = await Team.findOne({ organization: org._id, slug: teamSlug.toLowerCase() });
          if (team) {
            const members = await TeamMember.find({ team: team._id }).populate("user");
            members.forEach(m => {
              if (m.user) usersToNotify.add(m.user._id.toString());
            });
          }
        }
      }
    }

    if (usersToNotify.size === 0) return [];
    
    const notifications = [];
    for (const userIdStr of usersToNotify) {
      try {
        const notif = await notificationService.createNotification({
          recipient: userIdStr,
          sender: senderId,
          type: "MENTION",
          title: "You were mentioned",
          message: `${entityContext.contextType} mention by ${entityContext.senderName || "someone"}`,
          link: entityContext.link || "",
          metadata: { entityId: entityContext.entityId, entityType: entityContext.entityType }
        });
        if (notif) notifications.push(notif);
      } catch (err) {
        console.error("Mention notify error:", err);
      }
    }

    return notifications;
  }
}

module.exports = new MentionService();
