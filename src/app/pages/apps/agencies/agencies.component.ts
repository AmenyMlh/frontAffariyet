import { Component, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { User } from 'src/app/core/models/user.model';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-agencies',
  templateUrl: './agencies.component.html',
  styleUrls: ['./agencies.component.scss']
})
export class AgenciesComponent {
  users: User[] = [];
  selectedUser: User | null = null;
  userId: any;
  service = { searchTerm: '', page: 1, pageSize: 10, startIndex: 1, endIndex: 10 };
  totalRecords: number = 0;
  page: any = 1;
  pageSize: any = 3;
  startIndex: number = 0;
  endIndex: number = 3;  
  deleteId: any;

    constructor(private userService: UserService, private modalService: NgbModal) {}
    ngOnInit(): void {
      this.loadNotApprovedAgencies();
    }

    loadNotApprovedAgencies(): void {
      this.userService.getNotApprovedUsersWithDocuments() 
        .subscribe(
          (data: User[]) => {
            this.users = data;
            this.totalRecords = data.length;
          },
          (error) => {
            console.error('Failed to load not approved agencies', error);
          }
        );
    }
    approveUser(id: number): void {
      this.userService.approveUser(id).subscribe(
        (response) => {
          this. close();
          this.loadNotApprovedAgencies(); 
        },
        (error) => {
          console.error('Failed to approve user', error);
        }
      );
    }
    
    openDetailsModal(user: User, content: TemplateRef<any>): void {
      this.selectedUser = user;
      this.modalService.open(content);
    }
  
    close(): void {
      this.modalService.dismissAll();
    }
}
