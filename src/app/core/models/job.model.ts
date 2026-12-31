export interface Job {
    id: string;
    title: string;
    company: string;
    location: string;
    description: string;
    salary?: string;
    url: string;
    datePosted: string;
    apiSource: string;
}
