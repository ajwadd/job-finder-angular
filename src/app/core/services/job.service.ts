import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { Job } from '../models/job.model';

interface RemotiveJob {
    id: number;
    title: string;
    company_name: string;
    candidate_required_location: string;
    url: string;
    description: string;
    salary: string;
    publication_date: string;
    job_type: string;
    tags: string[];
}

interface RemotiveResponse {
    jobs: RemotiveJob[];
    'job-count': number;
}

@Injectable({ providedIn: 'root' })
export class JobService {
    constructor(private http: HttpClient) { }

    searchJobs(keyword: string = '', location: string = '', page: number = 1, resultsPerPage: number = 10): Observable<{ jobs: Job[]; total: number }> {
        // Build the URL - Remotive works with or without search keyword
        let url = `/remotive/remote-jobs?limit=200`;
        if (keyword && keyword.trim()) {
            url += `&search=${encodeURIComponent(keyword.trim())}`;
        }

        return this.http.get<RemotiveResponse>(url).pipe(
            map(response => {
                let jobs = response.jobs || [];

                // Filter by title only if a keyword was given
                if (keyword && keyword.trim()) {
                    const kw = keyword.toLowerCase().trim();
                    jobs = jobs.filter(j => j.title.toLowerCase().includes(kw));
                }

                // Filter by location if provided
                if (location && location.trim()) {
                    const loc = location.toLowerCase().trim();
                    jobs = jobs.filter(j =>
                        j.candidate_required_location.toLowerCase().includes(loc)
                    );
                }

                const total = jobs.length;

                // Client-side pagination
                const start = (page - 1) * resultsPerPage;
                const paginated = jobs.slice(start, start + resultsPerPage);

                return {
                    jobs: paginated.map(j => this.mapRemotiveJob(j)),
                    total
                };
            }),
            catchError(() => of({ jobs: [], total: 0 }))
        );
    }

    private mapRemotiveJob(job: RemotiveJob): Job {
        // Strip HTML tags from description
        const cleanDesc = job.description?.replace(/<[^>]*>/g, '').trim() || '';
        return {
            id: job.id.toString(),
            title: job.title,
            company: job.company_name || 'Entreprise inconnue',
            location: job.candidate_required_location || 'Remote',
            description: cleanDesc,
            salary: job.salary || undefined,
            url: job.url,
            datePosted: job.publication_date,
            apiSource: 'remotive'
        };
    }
}
