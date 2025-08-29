import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'src/app/core/models/subscription.model';
import { SubscriptionService } from 'src/app/core/services/subscription.service';

@Component({
  selector: 'app-subscription',
  templateUrl: './subscription.component.html',
  styleUrls: ['./subscription.component.scss']
})
export class SubscriptionComponent implements OnInit {
  subscriptions: Subscription[] = [];
  subscription: Subscription = new Subscription();
  selectedSubscription: Subscription | null = null;
  searchTerm: string = '';  
  submitted = false;
  service = { searchTerm: '', page: 1, pageSize: 10, startIndex: 1, endIndex: 10 };
  totalRecords: number = 0;
  page: any = 1;
  pageSize: any = 3;
  startIndex: number = 0;
  endIndex: number = 3;
  isEdit: boolean = false;  
  deleteId: any;
  uploading: boolean = false;
  uploadProgress: number = 0;
  showAlert = false;
  alertType = ''; 
  alertMessage = '';
 
  
  constructor(private subscriptionService: SubscriptionService,private modalService: NgbModal) { }

  ngOnInit(): void {
    this.loadSubscriptions();
  }

  loadSubscriptions(): void {
    this.subscriptionService.getAllSubscriptions().subscribe(
      (data: Subscription[]) => {
        this.subscriptions = data;
      },
      error => {
        console.error('Erreur lors de la récupération des abonnements', error);
      }
    );
  }
openModal(content: any) {
    this.submitted = false;
    this.isEdit = false;  
    this.subscription = new Subscription();  
    this.modalService.open(content, { size: 'md', centered: true });
  }
  get filteredSubscriptions(): Subscription[] {
    if (!this.searchTerm) {
      return this.subscriptions;
    }
    return this.subscriptions.filter(sub =>
      sub.durationInMonths.toString().includes(this.searchTerm) ||
      sub.price.toString().includes(this.searchTerm)
    );
  }
  submitForm(): void {
    if (this.isEdit) { 
      this.subscriptionService.updateSubscription(this.subscription.id, this.subscription).subscribe(
        response => {
          console.log('Subscription updated successfully', response);
          this.loadSubscriptions(); 
          this.close(); 
        },
        error => {
          console.error('Error updating subscription', error);
        }
      );
    } else {
      console.log('Subscription', this.subscription);
      this.subscriptionService.createSubscription(this.subscription).subscribe(
        response => {  
          console.log('Subscription added successfully', response);
          this.loadSubscriptions();
          this.close();
        },
        error => {
          console.error('Error adding subscription', error);
        }
      );
    }
  }
  
  editModal(content: any, id: number) {
    this.submitted = false;
    this.isEdit = true;  
    this.subscriptionService.getSubscriptionById(id).subscribe(
      (data: Subscription) => {
        this.subscription = data;  
        this.modalService.open(content, { size: 'md', centered: true });
      },
      (error) => {
        console.error('Failed to load subscription for editing', error);
      }
    );
  }
  

  confirm(content: any, id: any) {
    this.deleteId = id;
    this.modalService.open(content, { centered: true });
  }

  deleteSubscription() {
    if (this.deleteId) {
      this.subscriptionService.deleteSubscription(this.deleteId).subscribe(
        () => {
          console.log('Subscription deleted successfully');
          this.loadSubscriptions();
          this.close();
        },
        error => {
          console.error('Error deleting subscription', error);
        }
      );
    }
  }
  
  onCloseAlert(): void {
    this.showAlert = false;
  }
  close(): void {
    this.modalService.dismissAll();
  }
}
