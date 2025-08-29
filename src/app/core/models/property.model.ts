export class Property {
    id!: number;
    title: string ='';
    description: string ='';
    type: string='';  
    typeStanding: string='';
    files: string[] = [];
    images: string[]=[];
    price: number = 0;
    location: string='';
    propertyStatus: string=''; 
    piecesNumb: number=0;
    bathNumb: number=0;
    kitchenNumb: number=0;
    nbrEtage: number=0;
    area: number=0;
    likeCount: number=0;
    isLiked?: boolean;
    agencyId!: number;
    agencyName?: string;
    agencyProfilePicture?: string;

  }
  