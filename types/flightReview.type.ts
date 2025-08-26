export default class FlightReview {
  id: number;
  accountId: number;
  airlineId: number;
  rating: number;
  from: string;
  to: string;
  review: string;
  isVerified: boolean;
  createdAt: Date;
};
