/**
 * Utilities of the workspace that the other modules use.
 */
import { assertSession } from '~/modules/auth/store/accounts';

/**
 * The url of the thumbnail of a video of the workspace, on the platform of the session (`size`: width and height; without it, the
 * one the server gives).
 */
export const computeVideoThumbnail = (id: string, size?: number[]) => {
  const session = assertSession();
  return `${session.platform.url}/workspace/document/${id}${size && size[0] && size[1] ? `?thumbnail=${size[0]}x${size[1]}` : ''}`;
};
