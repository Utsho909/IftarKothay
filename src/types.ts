// Updated types to match Redesign

export interface IftarListing {
    id: string;
    landmark: string;
    address?: string;
    mapUrl: string;
    lat: number;
    lng: number;
    type?: string;
    contact?: string;
    notes?: string;
    upvotes: number;
    createdAt: string;
    isDaily: boolean;
}

export const MOCK_LISTINGS: IftarListing[] = [
    {
        id: '1',
        landmark: 'Road 27, beside Lake View Mosque',
        mapUrl: 'https://www.google.com/maps/place/23.7461,90.3742',
        lat: 23.7461,
        lng: 90.3742,
        type: 'Dates & Water, Khichuri, Full Meal',
        notes: 'Daily till Ramadan end · Queue from east entrance',
        upvotes: 12,
        createdAt: new Date().toISOString(),
        isDaily: true
    },
    {
        id: '2',
        landmark: 'Gulshan 2 Circle, near Agora',
        mapUrl: 'https://www.google.com/maps/place/23.7925,90.4078',
        lat: 23.7925,
        lng: 90.4078,
        type: 'Light Snacks, Drinks, Dates & Water',
        notes: 'First come first serve · ~200 packets',
        upvotes: 5,
        createdAt: new Date().toISOString(),
        isDaily: false
    }
];

// Helper to determine active status
export const isIftarActive = (_endTimeStr: string) => {
    return true;
}
